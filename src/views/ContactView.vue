<template>
  <div class="contact-page">
    <v-container class="max-width-lg py-10">
      <h1 class="text-h4 font-weight-bold text-secondary mb-2">Kontak & Lokasi Wordish</h1>
      <p class="text-body-1 text-grey-darken-1 mb-8">
        Kunjungi Training Center Wordish atau hubungi kami untuk konsultasi program bahasa.
      </p>

      <v-row>
        <v-col cols="12" md="6">
          <v-card class="pa-6 h-100" elevation="2">
            <h2 class="text-h6 font-weight-bold text-secondary mb-4">Lokasi & Kontak Wordish</h2>

            <!-- Alamat Denpasar -->
            <div class="d-flex align-start mb-4">
              <v-icon icon="mdi-map-marker" color="primary" class="mr-3 mt-1"></v-icon>
              <div>
                <div class="font-weight-bold text-subtitle-2 text-secondary">Cabang Denpasar</div>
                <div class="text-body-2 text-grey-darken-1 mb-1">
                  Wordish Denpasar, Pemecutan Kelod, Denpasar Barat, Kota Denpasar, Bali
                </div>
                <a
                  href="https://maps.app.goo.gl/XWoRT85jn7bwvrsR9"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-caption text-primary font-weight-bold text-decoration-none d-inline-flex align-center"
                >
                  Buka di Google Maps
                  <v-icon icon="mdi-open-in-new" size="14" class="ml-1"></v-icon>
                </a>
              </div>
            </div>

            <!-- Alamat Tabanan -->
            <div class="d-flex align-start mb-4">
              <v-icon icon="mdi-map-marker-outline" color="secondary" class="mr-3 mt-1"></v-icon>
              <div>
                <div class="font-weight-bold text-subtitle-2 text-secondary">Cabang Tabanan</div>
                <div class="text-body-2 text-grey-darken-1 mb-1">
                  Wordish Tabanan, Nyambu, Kediri, Kabupaten Tabanan, Bali
                </div>
                <a
                  href="https://maps.app.goo.gl/4HSksj5y8fmfbqaaA"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-caption text-primary font-weight-bold text-decoration-none d-inline-flex align-center"
                >
                  Buka di Google Maps
                  <v-icon icon="mdi-open-in-new" size="14" class="ml-1"></v-icon>
                </a>
              </div>
            </div>

            <v-divider class="my-4"></v-divider>

            <!-- Email -->
            <div class="d-flex align-start mb-3">
              <v-icon icon="mdi-email-outline" color="primary" class="mr-3 mt-1"></v-icon>
              <div>
                <div class="font-weight-bold">Email</div>
                <a href="mailto:wordish.id@gmail.com" class="text-body-2">wordish.id@gmail.com</a>
              </div>
            </div>

            <!-- WhatsApp -->
            <div class="d-flex align-start mb-3">
              <v-icon icon="mdi-whatsapp" color="success" class="mr-3 mt-1"></v-icon>
              <div>
                <div class="font-weight-bold">WhatsApp</div>
                <a href="https://wa.me/6287864734308?text=Halo%20Wordish,%20saya%20ingin%20bertanya%20mengenai%20program%20pelatihan%20bahasa%20[KODE:CNT-WA]" data-cta-code="CNT-WA" target="_blank" rel="noopener noreferrer" class="text-body-2">0878-6473-4308</a>
              </div>
            </div>

            <!-- Instagram -->
            <div class="d-flex align-start mb-3">
              <v-icon icon="mdi-instagram" color="#E1306C" class="mr-3 mt-1"></v-icon>
              <div>
                <div class="font-weight-bold">Instagram</div>
                <a href="https://instagram.com/wordish.id" target="_blank" rel="noopener noreferrer" class="text-body-2">@wordish.id</a>
              </div>
            </div>

            <!-- Jam Operasional -->
            <div class="d-flex align-start">
              <v-icon icon="mdi-clock-outline" color="primary" class="mr-3 mt-1"></v-icon>
              <div>
                <div class="font-weight-bold">Jam Operasional</div>
                <div class="text-body-2 text-grey-darken-1">Senin - Sabtu: 08.00 - 21.00 WITA</div>
              </div>
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" md="6">
          <v-card class="overflow-hidden h-100 d-flex flex-column" elevation="2">
            <v-tabs v-model="activeMapTab" bg-color="grey-lighten-4" color="primary" density="compact">
              <v-tab value="denpasar" class="text-none font-weight-bold">Peta Denpasar</v-tab>
              <v-tab value="tabanan" class="text-none font-weight-bold">Peta Tabanan</v-tab>
            </v-tabs>

            <div class="flex-grow-1" style="min-height: 380px;">
              <iframe
                v-if="activeMapTab === 'denpasar'"
                key="denpasar-map"
                title="Peta Wordish Denpasar"
                src="https://www.google.com/maps?q=-8.6866198,115.1883804&z=15&output=embed"
                width="100%"
                height="100%"
                style="border:0; min-height: 380px;"
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
                allowfullscreen
              ></iframe>

              <iframe
                v-else
                key="tabanan-map"
                title="Peta Wordish Tabanan"
                src="https://www.google.com/maps?q=-8.5696875,115.1525625&z=15&output=embed"
                width="100%"
                height="100%"
                style="border:0; min-height: 380px;"
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
                allowfullscreen
              ></iframe>
            </div>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const activeMapTab = ref('denpasar')
</script>
