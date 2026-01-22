import { supabase, ScanResult } from './supabase';

export class SupabaseService {
  // Save scan result to database
  static async saveScanResult(scanData: Omit<ScanResult, 'id' | 'created_at' | 'updated_at'>) {
    try {
      if (!supabase) {
        console.log('Supabase not configured, scan result not saved');
        return null;
      }

      // Use Supabase Auth UID - RLS policies expect Supabase auth.uid()
      const { data, error } = await supabase
        .from('scan_results')
        .insert([{
          ...scanData,
          user_id: scanData.user_id, // Use Supabase Auth UID
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        console.error('Supabase error saving scan result:', error);
        return null;
      }
      return data;
    } catch (error) {
      console.error('Error saving scan result:', error);
      return null;
    }
  }

  // Get scan results for a user
  static async getScanResults(userId: string, limit: number = 50) {
    try {
      if (!supabase) {
        console.log('Supabase not configured, returning empty scan results');
        return [];
      }

      // Use Firebase UID directly - RLS policies expect the original Firebase UID
      const { data, error } = await supabase
        .from('scan_results')
        .select('*')
        .eq('user_id', userId) // Use original Firebase UID directly
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Supabase error fetching scan results:', error);
        // Return empty array if table doesn't exist or other non-critical errors
        if (error.code === 'PGRST116' || error.message?.includes('relation') || error.message?.includes('does not exist')) {
          console.log('Database tables not yet created, returning empty history');
          return [];
        }
        throw error;
      }
      return data || [];
    } catch (error) {
      console.error('Error fetching scan results:', error);
      // Return empty array instead of throwing to prevent app crashes
      return [];
    }
  }

  // Get a specific scan result
  static async getScanResult(scanId: string, userId: string) {
    try {
      if (!supabase) {
        console.log('Supabase not configured, returning null');
        return null;
      }

      const { data, error } = await supabase
        .from('scan_results')
        .select('*')
        .eq('id', scanId)
        .eq('user_id', userId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching scan result:', error);
      throw error;
    }
  }

  // Delete a scan result
  static async deleteScanResult(scanId: string, userId: string) {
    try {
      if (!supabase) {
        console.log('Supabase not configured, returning false');
        return false;
      }

      const { error } = await supabase
        .from('scan_results')
        .delete()
        .eq('id', scanId)
        .eq('user_id', userId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error deleting scan result:', error);
      throw error;
    }
  }

  // Update user profile
  static async updateUserProfile(userId: string, updates: { name?: string; email?: string }) {
    try {
      if (!supabase) {
        console.log('Supabase not configured, returning null');
        return null;
      }

      const { data, error } = await supabase
        .from('users')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }

  // Create user profile
  static async createUserProfile(userId: string, email: string, name?: string) {
    try {
      if (!supabase) {
        console.log('Supabase not configured, returning null');
        return null;
      }

      const { data, error } = await supabase
        .from('users')
        .insert([{
          id: userId,
          email,
          name,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating user profile:', error);
      throw error;
    }
  }

  // Get user profile
  static async getUserProfile(userId: string) {
    try {
      if (!supabase) {
        console.log('Supabase not configured, returning null');
        return null;
      }

      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  }
}
