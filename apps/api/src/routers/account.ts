import { posthog } from "@api/lib/posthog";
import { authedProcedure } from "@api/procedures/authed";
import { router } from "@api/trpc";
import { logsnag } from "@utils/logsnag";

export const accountRouter = router({
  delete: authedProcedure.mutation(async ({ ctx }) => {
    const accountId = ctx.account.id;
    const email = ctx.account.email;

    await ctx.db
      .deleteFrom("Config")
      .where("accountId", "=", accountId)
      .execute();

    const vaults = await ctx.db
      .selectFrom("Vault")
      .select(["id", "provider"])
      .where("accountId", "=", accountId)
      .execute();

    for (const vault of vaults) {
      if (vault.provider === "CLOUDBLINK") {
        try {
          const stub = ctx.env.VAULT.getByName(vault.id);
          await (
            stub as unknown as {
              delete: (id: string, updateSpace: boolean) => Promise<void>;
            }
          ).delete(vault.id, false);
        } catch {
          // Continue even if vault cleanup fails
        }
      }
    }

    await ctx.db
      .deleteFrom("Vault")
      .where("accountId", "=", accountId)
      .execute();

    await ctx.db
      .deleteFrom("LegacyProfile")
      .where("accountId", "=", accountId)
      .execute();

    await ctx.db
      .deleteFrom("LegacyDevice")
      .where("accountId", "=", accountId)
      .execute();

    await ctx.db
      .deleteFrom("Space")
      .where("accountId", "=", accountId)
      .execute();

    await ctx.db
      .deleteFrom("Subscription")
      .where("accountId", "=", accountId)
      .execute();

    await ctx.db
      .deleteFrom("Session")
      .where("accountId", "=", accountId)
      .execute();

    await ctx.db
      .deleteFrom("AuthMethod")
      .where("accountId", "=", accountId)
      .execute();

    await ctx.db
      .deleteFrom("Account")
      .where("id", "=", accountId)
      .execute();

    ctx.waitUntil(
      (async () => {
        await logsnag({
          icon: "🗑",
          title: "Account deleted",
          description: `${email} just deleted their account.`,
          channel: "accounts",
        });

        await posthog({
          distinctId: accountId,
          event: "account_delete",
        });
      })(),
    );
  }),
});
