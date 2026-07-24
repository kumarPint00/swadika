import { getAdminDb } from "@/lib/firebase/admin";
import { apiError, noStoreJson } from "@/lib/server/api";
import { requireAdmin } from "@/lib/server/auth";

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const days = Math.min(90, Math.max(1, Number(new URL(request.url).searchParams.get("days") ?? 30)));
    const since = new Date(Date.now() - days * 86400000).toISOString();
    const result = await getAdminDb().collection("orders").where("createdAt", ">=", since).get();
    const orders = result.docs.map((doc) => doc.data());
    const paid = orders.filter((order) => ["captured", "refunded", "partially_refunded"].includes(order.paymentStatus));
    const dishCounts = new Map<string, number>();
    paid.forEach((order) =>
      order.items?.forEach((item: { name: string; quantity: number }) =>
        dishCounts.set(item.name, (dishCounts.get(item.name) ?? 0) + item.quantity),
      ),
    );
    return noStoreJson({
      analytics: {
        days,
        totalOrders: orders.length,
        revenuePaise: paid.reduce((sum, order) => sum + Number(order.totals?.totalPaise ?? 0), 0),
        averageOrderPaise: paid.length
          ? Math.round(paid.reduce((sum, order) => sum + Number(order.totals?.totalPaise ?? 0), 0) / paid.length)
          : 0,
        paymentSuccessRate: orders.length ? paid.length / orders.length : 0,
        cancellationRate: orders.length
          ? orders.filter((order) => order.status === "cancelled").length / orders.length
          : 0,
        topDishes: [...dishCounts.entries()]
          .map(([name, quantity]) => ({ name, quantity }))
          .sort((a, b) => b.quantity - a.quantity)
          .slice(0, 10),
      },
    });
  } catch (error) {
    return apiError(error);
  }
}

