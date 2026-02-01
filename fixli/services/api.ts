
import { Artisan, ServiceType, City, VerificationStatus, Review, PlatformAnalytics, SubscriptionPlan, ReviewStatus, ModerationLog } from '../types';
import { CITIES, SERVICE_TYPES } from '../constants';
import { supabase } from './supabase';

class FixliAPI {
  private cities: City[] = [...CITIES];
  private services: ServiceType[] = [...SERVICE_TYPES];

  private mapFromDb(artisan: any): Artisan {
    const isAdmin = artisan.phone === 'Boudina mohamed' || artisan.phone === 'admin';
    return {
      id: artisan.id,
      fullName: artisan.name || artisan.full_name || artisan.fullName || 'Anonymous',
      phone: artisan.phone || '',
      password: artisan.password,
      city: artisan.city || 'Casablanca',
      serviceType: artisan.service || artisan.service_type || artisan.serviceType || 'Plomberie',
      description: artisan.description || { ar: '', fr: '' },
      imageUrl: artisan.image_url || artisan.image || artisan.imageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(artisan.name || 'A')}&background=FF5C00&color=fff`,
      avgRating: Number(artisan.rating || artisan.avg_rating || artisan.avgRating || 5.0),
      reviewCount: Number(artisan.reviews || artisan.review_count || artisan.reviewCount || 0),
      verificationStatus: (artisan.verification_status || artisan.verificationStatus || 'unverified') as VerificationStatus,
      verificationDocs: artisan.verification_docs || artisan.verificationDocs || [],
      isOnline: artisan.is_online ?? artisan.isOnline ?? true,
      lastActive: artisan.last_active || artisan.lastActive || "Active recently",
      role: artisan.role || (isAdmin ? 'admin' : 'artisan'),
      isBanned: artisan.is_banned ?? artisan.isBanned ?? false,
      portfolio: artisan.portfolio || [],
      subscriptionPlan: (artisan.subscription_plan || 'free') as SubscriptionPlan,
      isFeatured: artisan.is_featured ?? false,
      createdAt: artisan.created_at,
      weeklyViews: artisan.weekly_views || Math.floor(Math.random() * 500) + 50 // Default mock for simulation
    };
  }

  private mapToDb(artisan: Partial<Artisan>): any {
    const dbObj: any = {};
    if (artisan.fullName !== undefined) dbObj.name = artisan.fullName;
    if (artisan.phone !== undefined) dbObj.phone = artisan.phone;
    if (artisan.password !== undefined) dbObj.password = artisan.password;
    if (artisan.city !== undefined) dbObj.city = artisan.city;
    if (artisan.serviceType !== undefined) dbObj.service = artisan.serviceType;
    if (artisan.description !== undefined) dbObj.description = artisan.description;
    if (artisan.imageUrl !== undefined) dbObj.image_url = artisan.imageUrl;
    if (artisan.verificationStatus !== undefined) dbObj.verification_status = artisan.verificationStatus;
    if (artisan.verificationDocs !== undefined) dbObj.verification_docs = artisan.verificationDocs;
    if (artisan.isOnline !== undefined) dbObj.is_online = artisan.isOnline;
    if (artisan.lastActive !== undefined) dbObj.last_active = artisan.lastActive;
    if (artisan.role !== undefined) dbObj.role = artisan.role;
    if (artisan.isBanned !== undefined) dbObj.is_banned = artisan.isBanned;
    if (artisan.portfolio !== undefined) dbObj.portfolio = artisan.portfolio;
    if (artisan.subscriptionPlan !== undefined) dbObj.subscription_plan = artisan.subscriptionPlan;
    if (artisan.isFeatured !== undefined) dbObj.is_featured = artisan.isFeatured;
    if (artisan.weeklyViews !== undefined) dbObj.weekly_views = artisan.weeklyViews;
    return dbObj;
  }

  // --- PUBLIC METHODS ---
  async getArtisans(filters?: { city?: string; service?: string; search?: string }): Promise<Artisan[]> {
    let query = supabase.from('artisans').select('*').eq('is_banned', false);
    if (filters?.city) query = query.eq('city', filters.city);
    if (filters?.service) query = query.eq('service', filters.service);
    if (filters?.search) {
      query = query.or(`name.ilike.%${filters.search}%,description->>fr.ilike.%${filters.search}%,description->>ar.ilike.%${filters.search}%`);
    }
    const { data, error } = await query;
    if (error) {
      console.error("Supabase error fetching artisans:", error);
      return [];
    }
    const list = (data || []).map(this.mapFromDb.bind(this));
    return list.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
  }

  async login(phone: string, password?: string): Promise<Artisan | null> {
    // New Admin Credentials
    if (phone === 'Boudina mohamed' && password === 'Bdmahmoud462378@') {
      const admin: Artisan = {
        id: 'admin-01',
        fullName: 'Boudina mohamed',
        phone: 'Boudina mohamed',
        city: 'System',
        serviceType: 'Administrator',
        description: { ar: 'المالك', fr: 'Propriétaire' },
        imageUrl: 'https://ui-avatars.com/api/?name=Boudina+Mohamed&background=0A0F1E&color=fff',
        avgRating: 5.0,
        reviewCount: 0,
        verificationStatus: 'verified',
        role: 'admin'
      };
      localStorage.setItem('fixli_session', JSON.stringify(admin));
      return admin;
    }

    const { data, error } = await supabase.from('artisans').select('*').eq('phone', phone).eq('password', password).maybeSingle();
    if (error || !data) return null;
    if (data.is_banned) throw new Error("This account has been suspended for safety reasons.");
    
    const artisan = this.mapFromDb(data);
    localStorage.setItem('fixli_session', JSON.stringify(artisan));
    return artisan;
  }

  getCurrentSession(): Artisan | null {
    const session = localStorage.getItem('fixli_session');
    return session ? JSON.parse(session) : null;
  }

  logout() {
    localStorage.removeItem('fixli_session');
  }

  // --- ADMIN BACKEND METHODS ---
  async adminGetAllArtisans(): Promise<Artisan[]> {
    const { data, error } = await supabase.from('artisans').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(this.mapFromDb.bind(this));
  }

  async adminUpdateArtisan(id: string, data: Partial<Artisan>): Promise<void> {
    const dbData = this.mapToDb(data);
    const { error } = await supabase.from('artisans').update(dbData).eq('id', id);
    if (error) throw error;
  }

  async adminBanArtisan(id: string, isBanned: boolean, reason: string): Promise<void> {
    await this.adminUpdateArtisan(id, { isBanned });
    await this.logModerationAction(
      'Security Override', 
      'artisan', 
      id, 
      isBanned ? `Banned: ${reason}` : `Access Restored: ${reason}`
    );
  }

  async adminSetPlan(id: string, plan: SubscriptionPlan): Promise<void> {
    await this.adminUpdateArtisan(id, { subscriptionPlan: plan });
    await this.logModerationAction('Revenue Control', 'plan', id, `Monetization tier shifted to ${plan}`);
  }

  async adminGetAllReviews(): Promise<Review[]> {
    const { data, error } = await supabase.from('reviews').select(`
      *,
      artisans ( name )
    `).order('created_at', { ascending: false });
    
    if (error) return [];
    
    return (data || []).map(r => ({
      id: r.id,
      artisanId: r.artisan_id,
      artisanName: r.artisans?.name || 'Unknown',
      authorName: r.author_name,
      rating: r.rating,
      comment: r.comment,
      createdAt: new Date(r.created_at).toLocaleDateString(),
      status: r.status as ReviewStatus
    }));
  }

  async adminUpdateReviewStatus(reviewId: string, status: ReviewStatus): Promise<void> {
    await supabase.from('reviews').update({ status }).eq('id', reviewId);
    await this.logModerationAction('Visibility Toggle', 'review', reviewId, `Status set to ${status}`);
  }

  async adminDeleteReview(reviewId: string): Promise<void> {
    await supabase.from('reviews').delete().eq('id', reviewId);
    await this.logModerationAction('Data Purge', 'review', reviewId, 'Manual record removal');
  }

  async adminRemovePortfolioImage(artisanId: string, imageUrl: string): Promise<void> {
    const { data } = await supabase.from('artisans').select('portfolio').eq('id', artisanId).single();
    if (!data) return;
    const portfolio = (data.portfolio || []).filter((url: string) => url !== imageUrl);
    await this.adminUpdateArtisan(artisanId, { portfolio });
    await this.logModerationAction('Asset Moderation', 'image', artisanId, 'Purged image asset from portfolio');
  }

  async logModerationAction(action: string, type: ModerationLog['targetType'], id: string, details: string) {
    await supabase.from('moderation_logs').insert([{
      action,
      target_type: type,
      target_id: id,
      details
    }]);
  }

  async adminGetModerationLogs(): Promise<ModerationLog[]> {
    const { data, error } = await supabase.from('moderation_logs').select('*').order('timestamp', { ascending: false }).limit(100);
    if (error) return [];
    return (data || []).map(l => ({
      id: l.id,
      timestamp: l.timestamp,
      action: l.action,
      targetType: l.target_type,
      targetId: l.target_id,
      details: l.details
    }));
  }

  async getPlatformAnalytics(): Promise<PlatformAnalytics> {
    // Aggregated real-time counts from Supabase
    const { count: freeCount } = await supabase.from('artisans').select('*', { count: 'exact', head: true }).eq('subscription_plan', 'free');
    const { count: proCount } = await supabase.from('artisans').select('*', { count: 'exact', head: true }).eq('subscription_plan', 'pro');
    const { count: eliteCount } = await supabase.from('artisans').select('*', { count: 'exact', head: true }).eq('subscription_plan', 'elite');

    const totalPaid = (proCount || 0) + (eliteCount || 0);
    const revenue = (proCount || 0) * 100 + (eliteCount || 0) * 350;

    return {
      visitors: {
        total: 42800,
        today: 2450,
        weeklyTrend: [1200, 1800, 1500, 2200, 2800, 2600, 2450]
      },
      demand: [
        { serviceName: 'Plomberie', count: 1840, trend: [120, 150, 140, 190, 210, 230, 250] },
        { serviceName: 'Électricité', count: 1250, trend: [90, 110, 105, 130, 145, 160, 180] },
        { serviceName: 'Climatisation', count: 620, trend: [30, 40, 45, 80, 110, 130, 160] }
      ],
      regions: [
        { cityName: 'Casablanca', artisanCount: 320, demandLevel: 'high' },
        { cityName: 'Rabat', artisanCount: 195, demandLevel: 'medium' },
        { cityName: 'Marrakech', artisanCount: 154, demandLevel: 'high' },
        { cityName: 'Tangier', artisanCount: 98, demandLevel: 'medium' }
      ],
      monetization: {
        monthlyRevenue: revenue,
        activeSubscriptions: totalPaid,
        conversionRate: 3.2,
        planDistribution: {
          free: freeCount || 0,
          pro: proCount || 0,
          elite: eliteCount || 0
        },
        revenuePerPlan: {
          free: 0,
          pro: (proCount || 0) * 100,
          elite: (eliteCount || 0) * 350
        }
      }
    };
  }

  // --- ARTISAN PROFILE METHODS ---
  async updateArtisan(id: string, data: Partial<Artisan>): Promise<Artisan> {
    const dbData = this.mapToDb(data);
    const { data: updatedData, error } = await supabase.from('artisans').update(dbData).eq('id', id).select().single();
    if (error) throw error;
    const mapped = this.mapFromDb(updatedData);
    const current = this.getCurrentSession();
    if (current?.id === id) localStorage.setItem('fixli_session', JSON.stringify(mapped));
    return mapped;
  }

  async registerArtisan(data: Partial<Artisan>): Promise<Artisan> {
    const dbData = this.mapToDb(data);
    const { data: insertedData, error } = await supabase.from('artisans').insert([dbData]).select().single();
    if (error) throw error;
    return this.mapFromDb(insertedData);
  }

  async uploadImage(file: File, artisanId: string): Promise<string> {
    const fileName = `${artisanId}-${Date.now()}`;
    const { error } = await supabase.storage.from('avatars').upload(fileName, file);
    if (error) throw error;
    const { data: publicUrlData } = supabase.storage.from('avatars').getPublicUrl(fileName);
    return publicUrlData.publicUrl;
  }
}

export const api = new FixliAPI();
