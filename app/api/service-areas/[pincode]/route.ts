import { apiError, noStoreJson } from "@/lib/server/api";
import { getServiceArea } from "@/lib/server/commerce";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ pincode: string }> },
) {
  try {
    const { pincode } = await params;
    return noStoreJson({ serviceArea: await getServiceArea(pincode) });
  } catch (error) {
    return apiError(error);
  }
}

