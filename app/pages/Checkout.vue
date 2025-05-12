<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { vMaska } from "maska/vue"
import {
  loadStripe,
  type PaymentIntent,
  type StripeElements,
  type StripeExpressCheckoutElement,
  type Stripe,
  type StripePaymentElement,
  type StripePaymentElementOptions,
  type StripeExpressCheckoutElementOptions
} from '@stripe/stripe-js';
import { useCartStore } from '~/stores/cart';
import { PencilIcon } from '@heroicons/vue/24/outline';

const config = useRuntimeConfig();
const cartStore = useCartStore();

// Stripe state
const stripe = ref<Stripe | null >(null);
const elements = ref<StripeElements | null>(null);
const paymentElement = ref<StripePaymentElement| null | undefined >(null);
const expressCheckoutElement = ref<StripeExpressCheckoutElement| null>(null);


// UI state
const errorMessage = ref('');
const errorMessageContactInfo = ref('');
const processing = ref(false);
const name = ref('');
const email = ref('');
const phone = ref('');
const showCardPayment = ref(false);
const contactFormSubmitted = ref(false);

// Use user session to prefill email if logged in
const { loggedIn, user } = useUserSession();

if (loggedIn.value && user.value?.email) {
  email.value = user.value.email;
  name.value = user.value.name || '';
  phone.value = user.value.phone || '';
}

// Cart items and total from payment intent metadata
const cartItems = computed(() => {
  // This workaround is because the `paymentIntent` object type is missing  `metadata` property in the js Stripe type definitions.
  const paymentIntent = cartStore.paymentIntent as PaymentIntent & {
      metadata?: { [key: string]: string }
  };

  if (!paymentIntent?.metadata?.cartItems) {
    return [];
  }

  try {
    const paymentIntentItems = JSON.parse(paymentIntent.metadata.cartItems);

    // Merge with cart store items to get product details (name, image, size)
    return paymentIntentItems.map((piItem: any) => {
      const cartItem = cartStore.cart.find(item => item.product.id === piItem.productId);

      if (cartItem) {
        return {
          product: {
            ...cartItem.product,
            price: piItem.price // Use price from payment intent
          },
          quantity: piItem.quantity // Use quantity from payment intent
        };
      }

      // Fallback if cart item not found (shouldn't happen in normal flow)
      return {
        product: {
          id: piItem.productId,
          name: `Product ${piItem.productId}`,
          image: '',
          size: '',
          price: piItem.price
        },
        quantity: piItem.quantity
      };
    });
  } catch (error) {
    console.error('Error parsing payment intent cart items:', error);
    return [];
  }
});

const totalAmount = computed(() => {
  if (cartStore.paymentIntent?.amount) {
    return (cartStore.paymentIntent.amount / 100).toFixed(2);
  }
  return '0.00';
});

// Add a ref to track if email input is focused
const emailInputFocused = ref(false)
const isValidEmail = (email: string) => {
  // Only validate if the input is not focused (user is not actively typing)
  if (emailInputFocused.value) return true
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}
const CART_COOKIE_NAME = 'dandy_breeze_shopping_cart'

// Extract Stripe elements initialization into a separate function
const initializeStripeElements = async () => {
  if (!stripe.value || !cartStore.paymentIntent?.client_secret) {
    return;
  }

  try {
    // Clean up existing elements if they exist
    if (expressCheckoutElement.value) {
      expressCheckoutElement.value.unmount();
      expressCheckoutElement.value = null;
    }
    if (paymentElement.value) {
      paymentElement.value.unmount();
      paymentElement.value = null;
    }

    // Add a small delay to ensure cleanup is complete
    await new Promise(resolve => setTimeout(resolve, 100));

    // Create Elements instance with client secret
    elements.value = stripe.value.elements({
      clientSecret: cartStore.paymentIntent.client_secret,
      appearance: {
        theme: 'stripe',
        variables: {
          colorPrimary: '#3B82F6',
          colorBackground: '#ffffff',
          colorText: '#1F2937',
          colorDanger: '#EF4444',
          fontFamily: 'system-ui, sans-serif',
          spacingUnit: '4px',
          borderRadius: '8px'
        }
      }
    });

    // Create Express Checkout Element for Apple Pay and Google Pay only
    expressCheckoutElement.value = elements.value.create('expressCheckout', {
      business: { name: 'Dandy Breeze Creamery' },
      buttonTheme: {
        applePay: 'black',
        googlePay: 'white',
      },
      billingAddressRequired: true,
      emailRequired: true,
      phoneNumberRequired: true,
      nameRequired: true,
      paymentMethods: {
        applePay: 'always',
        googlePay: 'always',
        link: 'never',
      },
    } as StripeExpressCheckoutElementOptions);

    // Wait for the element to be ready before mounting
     expressCheckoutElement.value.on('ready', () => {
      console.log('Express checkout element is ready');
    });


    expressCheckoutElement.value.on('confirm', (event: any) => handleSubmit(event));
    expressCheckoutElement.value.mount('#express-checkout-element');

    // Re-initialize payment element if contact form was already submitted
    if (contactFormSubmitted.value) {
      await initializePaymentElement();
    }
  } catch (error: any) {
    errorMessage.value = error.message || 'Failed to initialize Stripe elements';
  }
};

// If payment intent client secret or amount has changed -- if user signed out in a different browser tab or cart was updated , then re-initialize payment element
watch(
  () => ({
    clientSecret: cartStore.paymentIntent?.client_secret,
    amount: cartStore.paymentIntent?.amount
  }),
  async (newValues) => {
    if (newValues.clientSecret) {
      await initializeStripeElements();
    }
  }
);

// Watch for cart changes and redirect if cart becomes empty
watch(
  () => cartStore.cartCookie,
  async (newCartCookie) => {
    if (newCartCookie && newCartCookie.length === 0) {
      await navigateTo('/order');
    }
  },
  { deep: true }
);




// Initialize Stripe on mount
onMounted(async () => {
  try {
    // Load Stripe
    stripe.value = await loadStripe(config.public.stripePublishableKey as string );

    // If there is an existing payment intent, update payment intent if:
    // User is not logged in but payment intent has a customer attached
    if( cartStore.paymentIntentId && !loggedIn.value && cartStore.paymentIntent?.customer
    ) {
      await cartStore.cancelPaymentIntent();
    }

    // If there is an existing payment intent, update payment intent if:
    // 1. Payment intent amount does not match cart total
    // 2. User is logged in but customer in payment intent is null
    // All these conditions should be met before updating the payment intent
    if( cartStore.paymentIntentId && (
      cartStore.paymentIntent?.amount !== cartStore.getTotalStripePrice() ||
      loggedIn.value && !cartStore.paymentIntent?.customer
    )) {
      // This is to trigger the watcher for cart , so that the payment intent is updated
      cartStore.cartCookie = cartStore.cart;
      refreshCookie(CART_COOKIE_NAME);
      await nextTick();
      await cartStore.updatePaymentIntent();
    }


    if (!cartStore.paymentIntent) {
      const paymentIntent = await cartStore.createPaymentIntent();
      if (!paymentIntent.client_secret) throw new Error('No client secret returned from server');
      cartStore.setPaymentIntent(paymentIntent);
    }

    // Initialize Stripe elements
    await initializeStripeElements();

  } catch (error: any) {
    if(error.data?.statusMessage == "CART_EMPTY") {
      await navigateTo('/order');
    }
    errorMessage.value = error.message || 'Failed to initialize payment system';
  }
});


// Handle contact form submission for card payment
const handleContactSubmit = async () => {
  emailInputFocused.value = false
  errorMessageContactInfo.value = '';

  if (!email.value || !phone.value || !name.value || !isValidEmail(email.value)) {
    errorMessageContactInfo.value = 'Please provide name, email and phone number.';
    return;
  }

  try {
    // Initialize payment element
    contactFormSubmitted.value = true;
    await initializePaymentElement();
  } catch (error: any) {
    if (error.data?.message) {
      errorMessage.value = error.data.message;
    } else {
      errorMessage.value = error.message || 'Failed to initialize payment. Please try again.';
    }
  }
};



// Initialize payment element
const initializePaymentElement = async () => {
  try {
    // Do not create payment element if it's already created
    if( paymentElement.value) return;

    paymentElement.value = elements.value?.create('payment', {
      paymentMethodOrder: ['card'],
      layout: {
        type: 'tabs',
        defaultCollapsed: false
      },
      fields: {
        billingDetails: {
          name: 'never',
          email: 'never',
          phone: 'never',
          address: 'auto'
        }
      },
      terms: {
        card: 'never'
      }
    } as  StripePaymentElementOptions);

    paymentElement.value?.mount('#payment-element');
  } catch (error: any) {
    if (error.data?.message) {
      errorMessage.value = error.data.message;
    } else {
      errorMessage.value = error.message || 'Failed to initialize payment. Please try again.';
    }
  }
};

// Handle payment submission
async function handleSubmit(event: any) {
  if (processing.value) return;

  processing.value = true;
  errorMessage.value = '';

  try {
    if(stripe.value && elements.value) {
      let confirmParams: any = {
        return_url: `${window.location.origin}/payment-success`,
      };
      // Add name, email and phone to the payment method data object only if the event type is 'card' and not 'expressCheckout'
      if (event.elementType !== 'expressCheckout' && event.target.id == 'submit-card-payment-button') {
        confirmParams.payment_method_data = {
          billing_details: {
            name: name.value,
            email: email.value,
            phone: phone.value
          }
        };
      }
      let result = await stripe.value.confirmPayment({
        elements: elements.value,
        confirmParams
      });
      if (result.error) {
        errorMessage.value = result.error.message || 'Payment failed. Please try again.';
      }
    }

  } catch (error: any) {
    errorMessage.value = error.message || 'Payment failed';
  } finally {
    processing.value = false;
  }
}

</script>

<template>
  <div class="pt-40 pb-20">
    <div class="max-w-3xl mx-auto px-4">
      <h1 class="text-4xl font-bold mb-8">Checkout</h1>

      <!-- Order Summary -->
      <div class="bg-gray-50 rounded-2xl p-6 mb-8">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-2xl font-bold">Order Summary</h2>
        </div>

        <!-- Cart Items -->
        <div class="space-y-4">
          <div v-for="item in cartItems" :key="item.product.id" class="flex items-center justify-between">
            <div class="flex items-center space-x-4">
              <img :src="item.product.image" :alt="item.product.name" class="w-16 h-16 object-contain">
              <div>
                <h3 class="font-medium">{{ item.product.name }}</h3>
                <p class="text-sm text-gray-500">{{ item.product.size }}</p>
                <p class="text-sm text-gray-500">Quantity: {{ item.quantity }}</p>
              </div>
            </div>
            <p class="font-medium">${{ (item.product.price * item.quantity).toFixed(2) }}</p>
          </div>
        </div>

        <!-- Total -->
        <div class="mt-6 pt-6 border-t border-gray-200">
          <div class="flex justify-between items-center">
            <span class="text-lg font-medium">Total</span>
            <span class="text-2xl font-bold">${{ totalAmount }}</span>
          </div>
        </div>
      </div>

      <!-- Payment Section -->
      <div class="bg-white rounded-2xl p-6 mb-8 border border-gray-200">
        <h2 class="text-2xl font-bold mb-6">Payment Method</h2>

        <!-- Error Message -->
        <div v-if="errorMessage" class="mb-6 bg-red-50 text-red-600 p-4 rounded-lg">
          {{ errorMessage }}
        </div>

        <!-- Express Checkout -->
        <div id="express-checkout-element" class="mb-8"></div>

        <div class="relative flex items-center mb-8" v-if="!showCardPayment">
          <div class="flex-grow border-t border-gray-300"></div>
          <span class="flex-shrink-0 mx-4 text-gray-500">or pay with card</span>
          <div class="flex-grow border-t border-gray-300"></div>
        </div>

        <!-- Show Card Payment Button if not already showing -->
        <button
          v-if="!showCardPayment"
          @click="showCardPayment = true"
          class="w-full bg-gray-100 text-gray-800 py-4 rounded-full font-bold text-lg hover:bg-gray-200 transition-colors"
        >
          Pay with Card
        </button>

      </div>
      <div class="bg-white rounded-2xl p-6 mb-8 border border-gray-200" v-if="showCardPayment">

        <!-- Card Payment Section -->
        <div>
          <!-- Contact Information for Card Payment -->
          <div class="mb-8">
            <div class="flex items-center justify-between">
            <h3 class="text-lg font-semibold mb-4">Contact Information </h3>
              <span v-if="contactFormSubmitted" @click="contactFormSubmitted = false;"><PencilIcon style="width: 20px;"/></span>
            </div>
            <div v-if="errorMessageContactInfo" class="mb-6 bg-red-50 text-red-600 p-4 rounded-lg">
              {{ errorMessageContactInfo }}
            </div>
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  v-model="name"
                  :disabled="contactFormSubmitted"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="John Doe"
                  required
                >
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  v-model="email"
                  @focus="emailInputFocused = true"
                  @blur="emailInputFocused = false"
                  :class="[
                    'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
                    email && !isValidEmail(email) ? 'border-red-300' : 'border-gray-300'
                  ]"
                  :disabled="contactFormSubmitted"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="your@email.com"
                  required
                >
                <p v-if="email && !isValidEmail(email)" class="text-red-500 text-xs mt-1">
                  Please enter a valid email address
                </p>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  :disabled="contactFormSubmitted"
                  v-maska="'(###) ###-####'"
                  v-model="phone"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="(123) 456-7890"
                  required
                >
              </div>

              <button
                @click="handleContactSubmit"
                class="w-full bg-blue-600 text-white py-4 rounded-full font-bold text-lg hover:bg-blue-700 transition-colors"
                v-if="!contactFormSubmitted"
              >
                Continue to Payment
              </button>


            </div>
          </div>

          <!-- Payment Element -->
          <hr v-if="contactFormSubmitted" class="h-px my-8  mt-4 border-t border-gray-30">
          <h3 v-if="contactFormSubmitted" class="text-lg font-semibold mb-4">Card Details </h3>
          <div id="payment-element" class="mb-8" v-show="contactFormSubmitted"></div>

          <!-- Place Order Button -->
          <button
            @click="handleSubmit"
            id="submit-card-payment-button"
            v-if="contactFormSubmitted"
            :disabled="processing"
            class="w-full bg-blue-600 text-white py-4 rounded-full font-bold text-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ processing ? 'Processing...' : `Pay $${totalAmount}` }}
          </button>
        </div>


      </div>
    </div>
  </div>
</template>