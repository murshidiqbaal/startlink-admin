import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { UserVerification, UserBadge, VerificationStatus } from '../types/database';
import { toast } from 'sonner';

export const useVerification = () => {
  const [loading, setLoading] = useState(true);
  const [verifications, setVerifications] = useState<UserVerification[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fetchVerifications = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('user_verifications')
        .select(`
          *,
          profiles (
            id,
            full_name,
            email,
            role
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setVerifications(data as UserVerification[]);
    } catch (err: any) {
      setError(err.message);
      toast.error('Failed to fetch requests: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const approveRequest = async (verificationId: string, profileId: string, role: string) => {
    try {
      // 1. Update verification status
      const { error: vError } = await supabase
        .from('user_verifications')
        .update({ 
          status: 'Approved', 
          verified_at: new Date().toISOString() 
        })
        .eq('id', verificationId);

      if (vError) throw vError;

      // 2. Insert badge automatically
      const badgeData = role === 'investor' ? {
        profile_id: profileId,
        badge_key: 'verified_investor',
        badge_label: 'Verified Investor',
        badge_description: 'Approved investor on Startlink',
        icon: 'shield_check'
      } : {
        profile_id: profileId,
        badge_key: 'verified_mentor',
        badge_label: 'Verified Mentor',
        badge_description: 'Approved mentor on Startlink',
        icon: 'shield_check'
      };

      const { error: badgeError } = await supabase
        .from('user_badges')
        .insert(badgeData);

      if (badgeError) throw badgeError;

      toast.success('Request approved and badge awarded!');
      await fetchVerifications();
    } catch (err: any) {
      toast.error('Approval failed: ' + err.message);
    }
  };

  const rejectRequest = async (verificationId: string) => {
    try {
      const { error: rError } = await supabase
        .from('user_verifications')
        .update({ status: 'Rejected' })
        .eq('id', verificationId);

      if (rError) throw rError;

      toast.success('Request rejected.');
      await fetchVerifications();
    } catch (err: any) {
      toast.error('Rejection failed: ' + err.message);
    }
  };

  useEffect(() => {
    fetchVerifications();

    // Realtime subscription
    const channel = supabase
      .channel('public:user_verifications')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'user_verifications' },
        (payload) => {
          console.log('Realtime update received:', payload);
          fetchVerifications();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return {
    verifications,
    loading,
    error,
    approveRequest,
    rejectRequest,
    refresh: fetchVerifications
  };
};
