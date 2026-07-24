import { getAdminDb } from "@/lib/firebase/admin";
import { ApiException, apiError, noStoreJson } from "@/lib/server/api";
import { requireSession } from "@/lib/server/auth";

async function ownedAddress(uid: string, id: string) {
  const ref = getAdminDb().collection("addresses").doc(id);
  const snapshot = await ref.get();
  if (!snapshot.exists || snapshot.data()?.userId !== uid) {
    throw new ApiException(404, "ADDRESS_NOT_FOUND", "Address not found.");
  }
  return ref;
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ addressId: string }> },
) {
  try {
    const token = await requireSession();
    const { addressId } = await params;
    await (await ownedAddress(token.uid, addressId)).delete();
    return noStoreJson({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}

