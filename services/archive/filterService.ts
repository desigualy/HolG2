// services/archive/filterService.ts
import { createClient } from '@/lib/supabase/server';
import { ArchiveFilters } from '@/types/archive';

export async function fetchArchiveFilterOptions(): Promise<ArchiveFilters> {
  const supabase = createClient();
  
  try {
    // Normally fetched from DB — returning static data for now
    return {
      countries: [
        'France', 'Italy', 'Spain', 'Greece', 'Portugal',
        'Thailand', 'Japan', 'Bali', 'Vietnam', 'Australia',
        'USA', 'Canada', 'Mexico', 'Costa Rica', 'Brazil'
      ],
      travelerTypes: [
        'Solo', 'Couples', 'Friends', 'Families', 
        'Groups', 'Pets', 'Business', 'Luxury', 'Budget'
      ],
      dealTypes: [
        'All Inclusive', 'Flight + Hotel', 'Last Minute',
        'Early Bird', 'Luxury Escapes', 'Budget Deals',
        'Family Packages', 'Adventure Tours', 'Cruises'
      ],
      activities: [
        'Beach', 'Hiking', 'Skiing', 'City Break',
        'Cultural', 'Food & Wine', 'Wildlife', 
        'Wellness', 'Adventure', 'Shopping'
      ],
      amenities: [
        'Pool', 'Spa', 'Gym', 'Free WiFi',
        'Parking', 'Pet Friendly', 'Accessible',
        'Air Conditioning', 'Breakfast Included'
      ]
    };
  } catch (error) {
    console.error('Error fetching filter options:', error);
    return {
      countries: [],
      travelerTypes: [],
      dealTypes: [],
      activities: [],
      amenities: []
    };
  }
}
