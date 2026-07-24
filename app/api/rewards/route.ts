import { getAdminDb } from "@/lib/firebase/admin";
import { apiError, noStoreJson } from "@/lib/server/api";
import { getCurrentProfile } from "@/lib/server/auth";

export async function GET() {
  try {
    const profile = await getCurrentProfile();
    const ledger = await getAdminDb()
      .collection("rewardLedger")
      .where("userId", "==", profile.id)
      .orderBy("createdAt", "desc")
      .limit(100)
      .get();
    return noStoreJson({
      balance: profile.rewardsBalance,
      ledger: ledger.docs.map((doc) => doc.data()),
    });
  } catch (error) {
    return apiError(error);
  }
}

