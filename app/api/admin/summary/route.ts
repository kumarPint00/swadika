import { getAdminDb } from "@/lib/firebase/admin";
import { apiError, noStoreJson } from "@/lib/server/api";
import { requireAdmin } from "@/lib/server/auth";

export async function GET() {
  try {
    await requireAdmin();
    const db = getAdminDb();
    const today = new Date().toISOString().slice(0, 10);
    const [orders, users, menu, leads] = await Promise.all([
      db.collection("orders").where("createdAt", ">=", `${today}T00:00:00.000Z`).get(),
      db.collection("users").count().get(),
      db.collection("menuItems").get(),
      db.collection("leads").where("status", "==", "new").count().get(),
    ]);
    const orderData = orders.docs.map((doc) => doc.data());
    return noStoreJson({
      summary: {
        todayOrders: orderData.length,
        todayRevenuePaise: orderData
          .filter((order) => order.paymentStatus === "captured")
          .reduce((sum, order) => sum + Number(order.totals?.totalPaise ?? 0), 0),
        activeOrders: orderData.filter(
          (order) => !["delivered", "cancelled", "failed"].includes(order.status),
        ).length,
        customers: users.data().count,
        unavailableItems: menu.docs.filter((doc) => doc.data().isAvailable === false).length,
        newLeads: leads.data().count,
      },
    });
  } catch (error) {
    return apiError(error);
  }
}

