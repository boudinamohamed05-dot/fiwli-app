
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gafuljisdaarabahwbud.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdhZnVsamlzZGFhcmFiYWh3YnVkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk3Mjg0MTUsImV4cCI6MjA4NTMwNDQxNX0.uC_8Hm2alkS9nBr1Xx5gB5bI-gj7vm1jaYiDsvLTTmc';

export const supabase = createClient(supabaseUrl, supabaseKey);
