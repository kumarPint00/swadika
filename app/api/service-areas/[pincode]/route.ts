import { ApiException, apiError, noStoreJson } from "@/lib/server/api";
import { isIndianPincode } from "@/lib/domain/storefront";
import { isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { getServiceArea } from "@/lib/server/commerce";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ pincode: string }> },
) {
  try {
    const { pincode } = await params;
    if (!isIndianPincode(pincode)) throw new ApiException(400, "INVALID_PINCODE", "Enter a valid six-digit PIN code.");
    if (!isFirebaseAdminConfigured()) throw new ApiException(503, "DELIVERY_CHECK_UNAVAILABLE", "Delivery lookup is unavailable.");
    return noStoreJson({ serviceArea: await getServiceArea(pincode) });
  } catch (error) {
    return apiError(error);
  }
}

