/* Konfigurasi Koneksi Supabase LKP Binar Komputer */
(function () {
  'use strict';

  const SUPABASE_URL = 'https://jscktuaqqrypzenvkjyk.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_DH5ZTlJeq5qPkpfTNJ7pyg_1gi6lwl1';

  if (window.supabase && SUPABASE_URL.startsWith('http')) {
    window.sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } else {
    console.warn('Supabase belum dikonfigurasi. Berjalan dalam mode LocalStorage.');
    window.sb = null;
  }
})();
