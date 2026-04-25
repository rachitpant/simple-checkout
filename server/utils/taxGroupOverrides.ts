import { and, eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { taxGroupRateOverrides } from '~~/server/database/schema'

export type TaxTargetType = 'food_tax' | 'tip_tax' | 'service_charge_tax'

export interface GroupOverrideInput {
  menuItemTaxGroupId: number
  isExempt: boolean
  rate: number | null
  rateTakeout: number | null
  rateDinein: number | null
}

export async function getGroupOverrides(targetType: TaxTargetType, taxCategoryId: number) {
  const db = useDB()
  return db.select()
    .from(taxGroupRateOverrides)
    .where(
      and(
        eq(taxGroupRateOverrides.targetType, targetType),
        eq(taxGroupRateOverrides.taxCategoryId, taxCategoryId)
      )
    )
    .all()
}

export async function saveGroupOverrides(
  targetType: TaxTargetType,
  taxCategoryId: number,
  groupOverrides: GroupOverrideInput[]
) {
  const db = useDB()

  await db.delete(taxGroupRateOverrides)
    .where(
      and(
        eq(taxGroupRateOverrides.targetType, targetType),
        eq(taxGroupRateOverrides.taxCategoryId, taxCategoryId)
      )
    )

  if (groupOverrides.length > 0) {
    await db.insert(taxGroupRateOverrides).values(
      groupOverrides.map(g => ({
        targetType,
        taxCategoryId,
        menuItemTaxGroupId: g.menuItemTaxGroupId,
        isExempt: g.isExempt,
        rate: g.isExempt ? null : g.rate,
        rateTakeout: g.isExempt ? null : g.rateTakeout,
        rateDinein: g.isExempt ? null : g.rateDinein
      }))
    )
  }
}
