<script setup lang="ts">
import { ref } from 'vue';
import { CreditCard, Trash2, Plus, X } from 'lucide-vue-next';

interface SavedCard {
  id: string;
  last4: string;
  brand: string;
  expMonth: number;
  expYear: number;
  isDefault: boolean;
}

interface CardFormData {
  number: string;
  exp: string;
  cvc: string;
  name: string;
}

const savedCards = ref<SavedCard[]>([
  {
    id: '1',
    last4: '4242',
    brand: 'Visa',
    expMonth: 12,
    expYear: 2025,
    isDefault: true
  },
  {
    id: '2',
    last4: '5555',
    brand: 'Mastercard',
    expMonth: 8,
    expYear: 2024,
    isDefault: false
  }
]);

const showEditCard = ref(false);
const showAddCard = ref(false);
const selectedCardId = ref<string | null>(savedCards.value[0].id);
const useNewCard = ref(false);
const saveNewCard = ref(false);

const editingCard = ref<CardFormData>({
  number: '',
  exp: '',
  cvc: '',
  name: ''
});

const newCardData = ref<CardFormData>({
  number: '',
  exp: '',
  cvc: '',
  name: ''
});

const currentlyEditingCard = ref<SavedCard | null>(null);

const openEditCard = (card: SavedCard) => {
  currentlyEditingCard.value = card;
  editingCard.value = {
    number: `**** **** **** ${card.last4}`,
    exp: `${card.expMonth.toString().padStart(2, '0')}/${card.expYear}`,
    cvc: '***',
    name: 'John Doe' // In a real app, this would come from the saved card data
  };
  showEditCard.value = true;
};

const deleteCard = (cardId: string) => {
  savedCards.value = savedCards.value.filter(card => card.id !== cardId);
  if (selectedCardId.value === cardId) {
    selectedCardId.value = savedCards.value[0]?.id || null;
  }
};

const formatCardNumber = (value: string) => {
  const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
  const matches = v.match(/\d{4,16}/g);
  const match = (matches && matches[0]) || '';
  const parts = [];

  for (let i = 0, len = match.length; i < len; i += 4) {
    parts.push(match.substring(i, i + 4));
  }

  if (parts.length) {
    return parts.join(' ');
  } else {
    return value;
  }
};
</script>

<template>
  <div class="pt-40 pb-20">
    <div class="max-w-3xl mx-auto px-4">
      <h1 class="text-4xl font-bold mb-8">Checkout</h1>

      <!-- Order Summary -->
      <div class="bg-gray-50 rounded-2xl p-6 mb-8">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-2xl font-bold">Order Summary</h2>
          <button
            @click="$emit('openCart')"
            class="text-blue-600 hover:text-blue-700 font-medium"
          >
            Change Cart Items
          </button>
        </div>
        <!-- Cart items summary here - passed through props -->
      </div>

      <!-- Payment Method -->
      <div class="bg-white rounded-2xl p-6 mb-8 border border-gray-200">
        <h2 class="text-2xl font-bold mb-6">Payment Method</h2>

        <!-- Express Payment Methods -->
        <div class="grid grid-cols-2 gap-4 mb-8">
          <!-- Apple Pay -->
          <button class="flex items-center justify-center">
            <img src="@/assets/svg/Apple_Pay_Mark_RGB_041619.svg" alt="Apple Pay" class="h-12 w-auto">
          </button>

          <!-- Google Pay -->
          <button class="flex items-center justify-center">
            <img src="@/assets/svg/google-pay-mark_800.svg" alt="Google Pay" class="h-12 w-auto scale-150">
          </button>
        </div>

        <div class="relative flex items-center mb-8">
          <div class="flex-grow border-t border-gray-300"></div>
          <span class="flex-shrink-0 mx-4 text-gray-500">or pay with card</span>
          <div class="flex-grow border-t border-gray-300"></div>
        </div>

        <!-- Saved Cards -->
        <div v-if="!useNewCard" class="space-y-4 mb-6">
          <div
            v-for="card in savedCards"
            :key="card.id"
            class="flex items-center justify-between p-4 border rounded-xl"
            :class="selectedCardId === card.id ? 'border-blue-600 bg-blue-50' : 'border-gray-200'"
          >
            <div class="flex items-center">
              <input
                type="radio"
                :id="card.id"
                name="saved-card"
                :value="card.id"
                v-model="selectedCardId"
                class="mr-4"
              >
              <label :for="card.id" class="flex items-center cursor-pointer">
                <CreditCard class="w-6 h-6 mr-3 text-gray-600" />
                <div>
                  <p class="font-medium">{{ card.brand }} •••• {{ card.last4 }}</p>
                  <p class="text-sm text-gray-500">Expires {{ card.expMonth }}/{{ card.expYear }}</p>
                </div>
              </label>
            </div>
            <div class="flex items-center space-x-2">
              <button
                @click="openEditCard(card)"
                class="text-gray-500 hover:text-blue-600 transition-colors p-2"
              >
                Edit
              </button>
              <button
                @click="deleteCard(card.id)"
                class="text-gray-500 hover:text-red-600 transition-colors p-2"
              >
                <Trash2 class="w-5 h-5" />
              </button>
            </div>
          </div>

          <button
            @click="useNewCard = true"
            class="flex items-center text-blue-600 hover:text-blue-700 font-medium"
          >
            <Plus class="w-5 h-5 mr-2" />
            Use a new card
          </button>
        </div>

        <!-- New Card Form -->
        <div v-else class="space-y-4">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Card number
              </label>
              <input
                type="text"
                v-model="newCardData.number"
                @input="newCardData.number = formatCardNumber($event.target.value)"
                maxlength="19"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="1234 5678 9012 3456"
              >
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Expiration date
                </label>
                <input
                  type="text"
                  v-model="newCardData.exp"
                  maxlength="5"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="MM/YY"
                >
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  CVC
                </label>
                <input
                  type="text"
                  v-model="newCardData.cvc"
                  maxlength="3"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="123"
                >
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Name on card
              </label>
              <input
                type="text"
                v-model="newCardData.name"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="John Doe"
              >
            </div>
          </div>

          <div class="flex items-center">
            <input
              type="checkbox"
              id="save-card"
              v-model="saveNewCard"
              class="mr-2"
            >
            <label for="save-card" class="text-sm text-gray-700">
              Save this card for future purchases
            </label>
          </div>

          <button
            @click="useNewCard = false"
            class="text-blue-600 hover:text-blue-700 font-medium"
          >
            Use a saved card instead
          </button>
        </div>
      </div>

      <!-- Place Order Button -->
      <button class="w-full bg-blue-600 text-white py-4 rounded-full font-bold text-lg hover:bg-blue-700 transition-colors">
        Place Order
      </button>
    </div>

    <!-- Edit Card Modal -->
    <div v-if="showEditCard" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
        <div class="flex justify-between items-center mb-6">
          <h3 class="text-xl font-bold">Edit Card</h3>
          <button @click="showEditCard = false">
            <X class="w-6 h-6 text-gray-500 hover:text-gray-700" />
          </button>
        </div>

        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Card number
            </label>
            <input
              type="text"
              v-model="editingCard.number"
              disabled
              class="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100"
            >
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Expiration date
              </label>
              <input
                type="text"
                v-model="editingCard.exp"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="MM/YY"
              >
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                CVC
              </label>
              <input
                type="text"
                v-model="editingCard.cvc"
                disabled
                class="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100"
              >
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Name on card
            </label>
            <input
              type="text"
              v-model="editingCard.name"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
          </div>
        </div>

        <div class="mt-6 flex justify-end space-x-4">
          <button
            @click="showEditCard = false"
            class="px-4 py-2 text-gray-700 hover:text-gray-900"
          >
            Cancel
          </button>
          <button
            class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  </div>
</template>