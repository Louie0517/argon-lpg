import { directory } from "./directory";

export function GET() {
  return Response.json({
    ...directory,
    addressLookup: Boolean(process.env.GEOAPIFY_API_KEY?.trim()),
  });
}
