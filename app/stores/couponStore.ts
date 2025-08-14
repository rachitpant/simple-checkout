import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { format, parseISO } from 'date-fns'
import type { Coupon, CreateCouponData, UpdateCouponData } from '~~/types'

export const useCouponStore = defineStore('coupon', () => {
  const coupons = ref<Coupon[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Computed getters
  const getAllCoupons = computed(() => coupons.value)
  
  const getActiveCoupons = computed(() => 
    coupons.value.filter(coupon => coupon.isActive && !isCouponExpired(coupon))
  )

  // Helper functions
  const isCouponExpired = (coupon: Coupon): boolean => {
    if (!coupon.validUntil) return false
    const expiryDate = coupon.validUntil instanceof Date ? coupon.validUntil : new Date(coupon.validUntil)
    return expiryDate < new Date()
  }

  const formatDate = (dateValue: string | Date): string => {
    try {
      if (dateValue instanceof Date) {
        return format(dateValue, 'MMM dd, yyyy HH:mm')
      }
      return format(parseISO(dateValue), 'MMM dd, yyyy HH:mm')
    } catch {
      return 'Invalid date'
    }
  }

  const getDiscountDisplay = (coupon: Coupon): string => {
    if (coupon.discountType === 'percentage') {
      const display = `${coupon.percentageDiscount}%`
      if (coupon.maxDiscountAmount) {
        return `${display} (max $${coupon.maxDiscountAmount.toFixed(2)})`
      }
      return display
    } else {
      return `$${coupon.flatDiscountAmount?.toFixed(2) || '0.00'}`
    }
  }

  // API functions
  const fetchCoupons = async () => {
    loading.value = true
    error.value = null
    
    try {
      const { data } = await $fetch<{ data: Coupon[] }>('/api/admin/coupons')
      coupons.value = data
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch coupons'
      console.error('Error fetching coupons:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const createCoupon = async (couponData: CreateCouponData) => {
    loading.value = true
    error.value = null
    
    try {
      const { data } = await $fetch<{ data: Coupon }>('/api/admin/coupons', {
        method: 'POST',
        body: couponData
      })
      
      coupons.value.push(data)
    } catch (err: any) {
      error.value = err.message || 'Failed to create coupon'
      console.error('Error creating coupon:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const updateCoupon = async (id: number, updateData: UpdateCouponData) => {
    loading.value = true
    error.value = null
    
    try {
      const { data } = await $fetch<{ data: Coupon }>(`/api/admin/coupons/${id}`, {
        method: 'PUT',
        body: updateData
      })
      
      const index = coupons.value.findIndex(c => c.id === id)
      if (index !== -1) {
        coupons.value[index] = data
      }
    } catch (err: any) {
      error.value = err.message || 'Failed to update coupon'
      console.error('Error updating coupon:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const getCouponById = (id: number): Coupon | undefined => {
    return coupons.value.find(coupon => coupon.id === id)
  }

  return {
    // State
    coupons,
    loading,
    error,
    
    // Getters
    getAllCoupons,
    getActiveCoupons,
    
    // Actions
    fetchCoupons,
    createCoupon,
    updateCoupon,
    getCouponById,
    
    // Helpers
    isCouponExpired,
    formatDate,
    getDiscountDisplay
  }
})