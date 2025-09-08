
import { useDB } from '~~/server/database';
import { users } from '~~/server/database/schema';
import { eq } from 'drizzle-orm';

export default defineEventHandler(async (event) => {

    const session = await requireUserSession(event);
    const db = useDB();
    
    // Update the user's notification preference
    await db
      .update(users)
      .set({ 
        notifyForSubscriptionFeature: true,
        updatedAt: new Date()
      })
      .where(eq(users.email, session.user.email))
      .run();

    return { 
      success: true, 
      message: 'Successfully signed up for Subscription notifications'
    };
});
