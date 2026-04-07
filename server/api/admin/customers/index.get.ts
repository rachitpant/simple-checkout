import { sql } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { requireAdminSession } from '~~/server/utils/auth'

function timestampToISO(ts: string | number | null): string {
  if (!ts) return ''
  const n = typeof ts === 'string' ? parseInt(ts) : ts
  return new Date(n < 1e12 ? n * 1000 : n).toISOString()
}

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const db = useDB()
  const query = getQuery(event)

  const page = parseInt(query.page as string) || 1
  const limit = Math.min(parseInt(query.limit as string) || 50, 100)
  const offset = (page - 1) * limit
  const search = query.search as string || ''

  const searchClause = search
    ? sql`AND (lower(name) LIKE ${`%${search.toLowerCase()}%`} OR lower(email) LIKE ${`%${search.toLowerCase()}%`})`
    : sql``

  // Single UNION ALL query: registered users + guest customers, paginated at SQL level
  const results = await db.all<{
    id: string
    name: string
    email: string
    phone: string
    is_guest: number
    join_date: number
    order_count: number
    total_spent: number
    last_order_date: number | null
    admin_notes: string | null
  }>(sql`
    SELECT * FROM (
      SELECT
        cast(u.id as text) as id,
        u.name as name,
        u.email as email,
        coalesce(u.phone, '') as phone,
        0 as is_guest,
        u.created_at as join_date,
        coalesce(os.order_count, 0) as order_count,
        coalesce(os.total_spent, 0) as total_spent,
        os.last_order_date as last_order_date,
        u.admin_notes as admin_notes
      FROM users u
      LEFT JOIN (
        SELECT user_id, count(*) as order_count, sum(order_total) as total_spent, max(created_at) as last_order_date
        FROM orders
        WHERE user_id IS NOT NULL
        GROUP BY user_id
      ) os ON os.user_id = u.id
      WHERE 1=1 ${searchClause}

      UNION ALL

      SELECT
        'guest-' || email as id,
        GROUP_CONCAT(DISTINCT name) as name,
        email as email,
        '' as phone,
        1 as is_guest,
        min(created_at) as join_date,
        count(*) as order_count,
        coalesce(sum(order_total), 0) as total_spent,
        max(created_at) as last_order_date,
        null as admin_notes
      FROM orders
      WHERE user_id IS NULL AND email IS NOT NULL ${searchClause}
      GROUP BY email
    )
    ORDER BY order_count DESC, total_spent DESC
    LIMIT ${limit} OFFSET ${offset}
  `)

  // Count query
  const countResult = await db.get<{ count: number }>(sql`
    SELECT count(*) as count FROM (
      SELECT u.id
      FROM users u
      WHERE 1=1 ${searchClause}

      UNION ALL

      SELECT 'guest-' || email as id
      FROM orders
      WHERE user_id IS NULL AND email IS NOT NULL ${searchClause}
      GROUP BY email
    )
  `)
  const totalCount = countResult?.count ?? 0

  const data = results.map(row => ({
    id: row.id,
    name: row.name || '',
    email: row.email || '',
    phone: row.phone || '',
    isGuest: row.is_guest === 1,
    joinDate: timestampToISO(row.join_date),
    orderCount: row.order_count,
    totalSpent: Math.round(row.total_spent * 100) / 100,
    lastOrderDate: row.last_order_date ? timestampToISO(row.last_order_date) : null,
    adminNotes: row.admin_notes || ''
  }))

  return {
    data,
    pagination: {
      page,
      limit,
      totalCount,
      totalPages: Math.ceil(totalCount / limit)
    }
  }
})
