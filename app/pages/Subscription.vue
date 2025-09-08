<script setup lang="ts">
import { Milk, DollarSign, CalendarCheck, PauseCircle, AlertCircle, CheckCircle2 } from 'lucide-vue-next';
const { user, loggedIn } = useUserSession();
const isNotificationRequested = ref(false);
const isLoading = ref(false);

const requestNotification = async () => {


  isLoading.value = true;

  try {
    const { success } = await $fetch('/api/subscription/notify', {
      method: 'POST'
    });

    if (success) {
      isNotificationRequested.value = true;
    }
  } catch (error) {
    console.error('Error requesting notification:', error);
    // You could add a toast notification here for error handling
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <div class="pt-40 pb-20">
    <div class="max-w-7xl mx-auto px-4">
      <!-- Hero Section -->
      <div class="text-center mb-16">
        <div class="flex items-center justify-center gap-4 mb-6">
          <h1 class="text-5xl font-bold">Weekly Milk Subscription</h1>
          <div class="text-2xl text-gray-400 italic font-light">Coming soon</div>
        </div>

        <p class="text-xl text-gray-600 max-w-3xl mx-auto">
          Never run out of fresh milk again! Subscribe to our weekly pickup service and enjoy guaranteed availability of our premium Jersey milk.
        </p>
      </div>

      <!-- How It Works -->
      <div class="mb-20">
        <h2 class="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div class="grid md:grid-cols-3 gap-8">
          <div class="bg-blue-50 p-8 rounded-3xl text-center">
            <div class="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
              <CalendarCheck class="w-8 h-8 text-blue-600" />
            </div>
            <h3 class="text-xl font-bold mb-4">1. Choose Your Plan</h3>
            <p class="text-gray-600">
              Select how many bottles of white milk you want each week. Your subscription covers 4 weeks of pickups.
            </p>
          </div>
          <div class="bg-blue-50 p-8 rounded-3xl text-center">
            <div class="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
              <DollarSign class="w-8 h-8 text-blue-600" />
            </div>
            <h3 class="text-xl font-bold mb-4">2. Pay in Advance</h3>
            <p class="text-gray-600">
              Pay for your 4-week subscription in cash. This helps us keep costs low and prices affordable.
            </p>
          </div>
          <div class="bg-blue-50 p-8 rounded-3xl text-center">
            <div class="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
              <Milk class="w-8 h-8 text-blue-600" />
            </div>
            <h3 class="text-xl font-bold mb-4">3. Weekly Pickup</h3>
            <p class="text-gray-600">
              Your milk will be ready every Saturday. No need to place weekly orders - we've got you covered!
            </p>
          </div>
        </div>
      </div>

      <!-- Benefits -->
      <div class="mb-20 bg-gray-50 rounded-3xl p-12">
        <h2 class="text-3xl font-bold text-center mb-12">Subscription Benefits</h2>
        <div class="grid md:grid-cols-2 gap-8">
          <div class="flex items-start">
            <CheckCircle2 class="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
            <div class="ml-4">
              <h3 class="text-xl font-bold mb-2">Guaranteed Availability</h3>
              <p class="text-gray-600">Your milk is always reserved, even during high-demand periods.</p>
            </div>
          </div>
          <div class="flex items-start">
            <CheckCircle2 class="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
            <div class="ml-4">
              <h3 class="text-xl font-bold mb-2">Flexible Management</h3>
              <p class="text-gray-600">Pause subscription, skip weeks, or adjust quantities as needed.</p>
            </div>
          </div>
          <div class="flex items-start">
            <CheckCircle2 class="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
            <div class="ml-4">
              <h3 class="text-xl font-bold mb-2">Use Balance for Other Products</h3>
              <p class="text-gray-600">Apply your subscription balance to chocolate milk or other dairy products.</p>
            </div>
          </div>
          <div class="flex items-start">
            <CheckCircle2 class="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
            <div class="ml-4">
              <h3 class="text-xl font-bold mb-2">Simple Cash Payment</h3>
              <p class="text-gray-600">One upfront payment covers your 4-week subscription.</p>
            </div>
          </div>
        </div>
      </div>

      <!-- FAQ -->
      <div class="mb-20">
        <h2 class="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
        <div class="grid md:grid-cols-2 gap-8">
          <div class="bg-white p-8 rounded-3xl shadow-sm">
            <h3 class="text-xl font-bold mb-4">How is the subscription cost calculated?</h3>
            <p class="text-gray-600">
              Your weekly order total is multiplied by 4 to cover a month of pickups. For example, if you subscribe to 3 bottles per week at $4.25 each, your weekly total is $12.75, and your subscription cost would be $51 for four weeks.
            </p>
          </div>
          <div class="bg-white p-8 rounded-3xl shadow-sm">
            <h3 class="text-xl font-bold mb-4">How do I pay for my subscription?</h3>
            <p class="text-gray-600">
              We accept cash only for subscriptions, which helps us keep our prices low. You can pay during any pickup. We'll notify you when your balance is getting low so you can add more funds during your next pickup. Your subscription balance can also be used for other products!
            </p>
          </div>
          <div class="bg-white p-8 rounded-3xl shadow-sm">
            <h3 class="text-xl font-bold mb-4">Can I change my pickup quantity?</h3>
            <p class="text-gray-600">
              Yes! You can adjust your pickup quantity for any week. Just let us know in advance if you need more or fewer bottles than your usual subscription amount. The online system is flexible and allows you to make changes.
            </p>
          </div>
          <div class="bg-white p-8 rounded-3xl shadow-sm">
            <h3 class="text-xl font-bold mb-4">What if I need to skip a pickup?</h3>
            <p class="text-gray-600">
              No problem! You can pause your subscription or skip individual pickups. Just notify us in advance, and your subscription balance will remain for future use.
            </p>
          </div>
          <div class="bg-white p-8 rounded-3xl shadow-sm">
            <h3 class="text-xl font-bold mb-4">What happens if I miss pickups?</h3>
            <p class="text-gray-600">
              If you miss three consecutive pickups without notification, your subscription will be cancelled. We encourage communication to avoid any issues.
            </p>
          </div>
          <div class="bg-white p-8 rounded-3xl shadow-sm">
            <h3 class="text-xl font-bold mb-4">When will I know to add more funds?</h3>
            <p class="text-gray-600">
              We'll remind you when your subscription balance is getting low. You can add more funds during any pickup. This ensures you never run out of your weekly milk supply while keeping the payment process simple and convenient.
            </p>
          </div>
        </div>
      </div>

      <!-- CTA -->
      <div class="text-center">
        <button
          @click="requestNotification"
          :disabled="!loggedIn || isLoading || isNotificationRequested"
          :class="[
            'px-8 py-4 rounded-full text-xl font-bold transition-all transform hover:scale-105 flex items-center justify-center gap-3 mx-auto',
            isNotificationRequested
              ? 'bg-green-600 text-white cursor-default'
              : loggedIn
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-400 text-gray-200 cursor-not-allowed'
          ]"
        >
          <template v-if="isLoading">
            <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
            Processing...
          </template>
          <template v-else-if="isNotificationRequested">
            <CheckCircle2 class="w-6 h-6" />
            We will email you when available
          </template>
          <template v-else-if="loggedIn">
            <AlertCircle class="w-6 h-6" />
            Notify Me When Available
          </template>
          <template v-else>
            <AlertCircle class="w-6 h-6" />
            Login to Get Notified
          </template>
        </button>
        <p class="mt-4 text-gray-600">
          Questions? Call us at 317-508-4978
        </p>
      </div>
    </div>
  </div>
</template>