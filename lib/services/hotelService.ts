export interface HotelSearchParams {
  location: string;
  checkIn: string;
  checkOut: string;
  guests: number;
}

export interface HotelResult {
  id: string;
  name: string;
  pricePerNight: number;
  currency: string;
}

/**
 * Pure interface for hotel search – callers must supply a fetcher.
 */
export type HotelSearchFetcher = (
  params: HotelSearchParams,
) => Promise<HotelResult[]>;

export async function searchHotels(
  params: HotelSearchParams,
  fetcher: HotelSearchFetcher,
): Promise<HotelResult[]> {
  return fetcher(params);
}
