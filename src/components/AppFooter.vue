<template>
  <footer class="bg-secondary text-white pt-10 pb-6">
    <v-container class="max-width-xl px-4">
      <v-row class="g-6 mb-6">
        <!-- Brand & Ringkasan Singkat -->
        <v-col cols="12" md="4">
          <div class="mb-4">
            <img
              src="/logo-footer.webp"
              alt="Wordish Logo"
              height="88"
              style="display: block; object-fit: contain; max-width: 100%;"
            />
          </div>
          <p class="text-body-2 text-grey-lighten-1 mb-4" style="line-height: 1.6; max-width: 340px;">
            Lembaga pelatihan bahasa Mandarin, Korea, dan Inggris untuk kemahiran komunikasi, karier global, dan persiapan beasiswa.
          </p>

          <!-- Social Media Icons -->
          <div class="d-flex align-center ga-2">
            <v-btn
              icon
              size="small"
              variant="tonal"
              color="white"
              href="https://instagram.com/wordish.id"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram Wordish"
              title="Instagram"
            >
              <v-icon icon="mdi-instagram" size="18"></v-icon>
            </v-btn>
            <v-btn
              icon
              size="small"
              variant="tonal"
              color="white"
              href="https://tiktok.com/@wordish.id"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok Wordish"
              title="TikTok"
            >
              <v-icon icon="mdi-music-note" size="18"></v-icon>
            </v-btn>
            <v-btn
              icon
              size="small"
              variant="tonal"
              color="white"
              href="https://youtube.com/@wordish"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube Wordish"
              title="YouTube"
            >
              <v-icon icon="mdi-youtube" size="18"></v-icon>
            </v-btn>
            <v-btn
              icon
              size="small"
              variant="tonal"
              color="white"
              href="mailto:wordish.id@gmail.com"
              aria-label="Email Wordish"
              title="Email"
            >
              <v-icon icon="mdi-email-outline" size="18"></v-icon>
            </v-btn>
            <v-btn
              icon
              size="small"
              variant="tonal"
              color="white"
              href="https://wa.me/6287864734308?text=Halo%20Wordish,%20saya%20ingin%20konsultasi%20kursus%20[KODE:FTR-WA-ICON]"
              data-cta-code="FTR-WA-ICON"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Wordish"
              title="WhatsApp"
            >
              <v-icon icon="mdi-whatsapp" size="18"></v-icon>
            </v-btn>
          </div>
        </v-col>

        <!-- Program Bahasa -->
        <v-col cols="6" sm="4" md="2">
          <div class="text-subtitle-2 font-weight-bold text-accent mb-3 text-uppercase">Program</div>
          <ul class="list-unstyled text-body-2 pa-0 ma-0">
            <li class="mb-2"><router-link to="/products?lang=mandarin" class="footer-link">Mandarin</router-link></li>
            <li class="mb-2"><router-link to="/products?lang=english" class="footer-link">English</router-link></li>
            <li class="mb-2"><router-link to="/products?lang=korean" class="footer-link">Korea</router-link></li>
            <li class="mb-2"><router-link to="/tryout" class="footer-link">Tes Penempatan Level</router-link></li>
          </ul>
        </v-col>

        <!-- Layanan & Menu -->
        <v-col cols="6" sm="4" md="2">
          <div class="text-subtitle-2 font-weight-bold text-accent mb-3 text-uppercase">Navigasi</div>
          <ul class="list-unstyled text-body-2 pa-0 ma-0">
            <li class="mb-2"><router-link to="/products" class="footer-link">Semua Kursus</router-link></li>
            <li class="mb-2"><router-link to="/books" class="footer-link">Buku Pelajaran</router-link></li>
            <li class="mb-2"><router-link to="/elearning" class="footer-link">E-Learning</router-link></li>
            <li class="mb-2"><router-link to="/about" class="footer-link">Tentang Kami</router-link></li>
            <li class="mb-2"><router-link to="/contact" class="footer-link">Kontak & Lokasi</router-link></li>
          </ul>
        </v-col>

        <!-- Kontak & WhatsApp Action -->
        <v-col cols="12" sm="4" md="4">
          <div class="text-subtitle-2 font-weight-bold text-accent mb-3 text-uppercase">Kontak Kami</div>
          
          <div class="text-body-2 text-grey-lighten-1 mb-2 d-flex align-start">
            <v-icon icon="mdi-map-marker" size="18" color="accent" class="mr-2 mt-1 flex-shrink-0"></v-icon>
            <div>
              <span>Denpasar: </span>
              <a
                href="https://maps.app.goo.gl/XWoRT85jn7bwvrsR9"
                target="_blank"
                rel="noopener noreferrer"
                class="footer-link text-decoration-underline"
              >
                Lihat di Maps
              </a>
            </div>
          </div>

          <div class="text-body-2 text-grey-lighten-1 mb-2 d-flex align-start">
            <v-icon icon="mdi-map-marker-outline" size="18" color="accent" class="mr-2 mt-1 flex-shrink-0"></v-icon>
            <div>
              <span>Tabanan: </span>
              <a
                href="https://maps.app.goo.gl/4HSksj5y8fmfbqaaA"
                target="_blank"
                rel="noopener noreferrer"
                class="footer-link text-decoration-underline"
              >
                Lihat di Maps
              </a>
            </div>
          </div>

          <div class="text-body-2 text-grey-lighten-1 mb-2 d-flex align-center">
            <v-icon icon="mdi-clock-outline" size="18" class="mr-2 flex-shrink-0"></v-icon>
            <span>Senin - Sabtu: 08.00 - 21.00 WITA</span>
          </div>
          <div class="text-body-2 text-grey-lighten-1 mb-4 d-flex align-center">
            <v-icon icon="mdi-email-outline" size="18" class="mr-2 flex-shrink-0"></v-icon>
            <a href="mailto:wordish.id@gmail.com" class="footer-link">wordish.id@gmail.com</a>
          </div>

          <v-btn
            color="success"
            size="small"
            class="text-none font-weight-bold"
            prepend-icon="mdi-whatsapp"
            href="https://wa.me/6287864734308?text=Halo%20Wordish,%20saya%20ingin%20konsultasi%20kelas%20[KODE:FTR-KONSUL]"
            data-cta-code="FTR-KONSUL"
            target="_blank"
            rel="noopener noreferrer"
          >
            Konsultasi via WhatsApp
          </v-btn>
        </v-col>
      </v-row>

      <v-divider class="border-opacity-25 my-5"></v-divider>

      <!-- Bottom Bar -->
      <div class="d-flex flex-column flex-md-row align-center justify-space-between text-caption text-grey-lighten-2 ga-2">
        <div>
          © 2026 Wordish. All rights reserved.
        </div>
        <div class="d-flex align-center ga-3">
          <span>Lembaga Pelatihan Bahasa Asing</span>
          <span>•</span>
          <span>Standar HSK • EPS-TOPIK • CEFR</span>
          <span>•</span>
          <router-link to="/admin" class="footer-link d-inline-flex align-center ga-1" style="opacity: 0.7;">
            <v-icon icon="mdi-shield-lock-outline" size="14"></v-icon>
            Admin Panel
          </router-link>
        </div>
      </div>
    </v-container>
  </footer>
</template>

<script setup>
</script>

<style scoped>
.list-unstyled {
  list-style: none;
}

.footer-link {
  color: #cbd5e1;
  text-decoration: none;
  transition: color 0.2s ease;
}

.footer-link:hover {
  color: #ff6e02;
  text-decoration: underline;
}
</style>
