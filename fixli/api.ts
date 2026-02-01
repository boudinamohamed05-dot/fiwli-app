
import { Artisan, ServiceType, City, Review } from './types';
import { ARTISANS, CITIES, SERVICE_TYPES } from './constants';

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

class FixliAPI {
  private artisans: Artisan[] = [];
  private cities: City[] = [];
  private services: ServiceType[] = [];

  constructor() {
    this.init();
  }

  private init() {
    const savedArtisans = localStorage.getItem('fixli_artisans');
    if (savedArtisans) {
      this.artisans = JSON.parse(savedArtisans);
    } else {
      this.artisans = [...ARTISANS];
      this.saveArtisans();
    }
    this.cities = [...CITIES];
    this.services = [...SERVICE_TYPES];
  }

  private saveArtisans() {
    localStorage.setItem('fixli_artisans', JSON.stringify(this.artisans));
  }

  async getArtisans(filters?: { city?: string; service?: string; search?: string }): Promise<Artisan[]> {
    await delay(400);
    let results = [...this.artisans];

    if (filters?.city) {
      results = results.filter(a => a.city === filters.city);
    }
    if (filters?.service) {
      results = results.filter(a => a.serviceType === filters.service);
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      results = results.filter(a => 
        a.fullName.toLowerCase().includes(q) || 
        a.description.fr.toLowerCase().includes(q) || 
        a.description.ar.toLowerCase().includes(q)
      );
    }

    return results;
  }

  async getTopArtisansPerService(): Promise<Artisan[]> {
    await delay(300);
    return this.services.map(service => {
      const candidates = this.artisans.filter(a => a.serviceType === service.name.fr);
      if (candidates.length === 0) return null;
      return [...candidates].sort((a, b) => b.avgRating - a.avgRating)[0];
    }).filter((a): a is Artisan => a !== null);
  }

  async login(phone: string): Promise<Artisan | null> {
    await delay(800);
    const artisan = this.artisans.find(a => a.phone === phone);
    if (artisan) {
      localStorage.setItem('fixli_session', JSON.stringify(artisan));
      return artisan;
    }
    return null;
  }

  async updateArtisan(id: string, data: Partial<Artisan>): Promise<Artisan> {
    await delay(1000);
    const index = this.artisans.findIndex(a => a.id === id);
    if (index === -1) throw new Error('Artisan not found');
    
    // Rating and reviews are protected
    const { avgRating, reviewCount, ...editableData } = data;
    
    this.artisans[index] = { ...this.artisans[index], ...editableData };
    this.saveArtisans();
    
    const updated = this.artisans[index];
    localStorage.setItem('fixli_session', JSON.stringify(updated));
    return updated;
  }

  async registerArtisan(data: Partial<Artisan>): Promise<Artisan> {
    await delay(1000);
    const newArtisan: Artisan = {
      id: Math.random().toString(36).substr(2, 9),
      fullName: data.fullName || 'Anonymous',
      phone: data.phone || '',
      city: data.city || 'Casablanca',
      serviceType: data.serviceType || 'Plomberie',
      description: data.description || { ar: '', fr: '' },
      imageUrl: data.imageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(data.fullName || 'A')}&background=FF5C00&color=fff&size=400`,
      avgRating: 5.0,
      reviewCount: 0,
      // Add missing verificationStatus
      verificationStatus: 'unverified'
    };

    this.artisans.unshift(newArtisan);
    this.saveArtisans();
    localStorage.setItem('fixli_session', JSON.stringify(newArtisan));
    return newArtisan;
  }

  getCurrentSession(): Artisan | null {
    const session = localStorage.getItem('fixli_session');
    return session ? JSON.parse(session) : null;
  }

  logout() {
    localStorage.removeItem('fixli_session');
  }

  async getMetadata() {
    return {
      cities: this.cities,
      services: this.services
    };
  }
}

export const api = new FixliAPI();
