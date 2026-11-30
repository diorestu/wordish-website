<template>
  <div class="shadcn-admin-layout">
    <!-- Top Header Bar (Fixed / Sticky at top) -->
    <header class="shadcn-topbar">
      <div class="topbar-left">
        <!-- Mobile Sidebar Toggle -->
        <button class="icon-btn d-lg-none" @click="sidebarOpen = !sidebarOpen" aria-label="Toggle Navigation">
          <v-icon :icon="sidebarOpen ? 'mdi-close' : 'mdi-menu'" size="18"></v-icon>
        </button>

        <div class="brand-badge">
          <div class="brand-logo-sq">W</div>
          <div class="brand-info">
            <span class="brand-title">Wordish Admin</span>
            <span class="brand-sub">Academic Workspace</span>
          </div>
        </div>
      </div>

      <div class="topbar-right">
        <!-- DB Status Indicator -->
        <div class="status-indicator-badge" :class="classesStore.dbConnected ? 'is-connected' : 'is-offline'">
          <span class="status-dot"></span>
          <span class="d-none d-sm-inline">{{ classesStore.dbConnected ? 'SQLite Live' : 'Offline' }}</span>
        </div>

        <!-- Public Site Link -->
        <router-link to="/products" class="btn-ghost btn-sm text-xs font-medium d-none d-sm-inline-flex align-center ga-1">
          <v-icon icon="mdi-open-in-new" size="14"></v-icon>
          Lihat Web
        </router-link>

        <div class="topbar-divider d-none d-sm-block"></div>

        <!-- Admin Profile -->
        <div class="user-pill" v-if="adminAuthStore.admin">
          <div class="user-avatar-sm">
            {{ adminAuthStore.admin.name.charAt(0) }}
          </div>
          <div class="user-meta d-none d-md-flex">
            <span class="user-name">{{ adminAuthStore.admin.name }}</span>
            <span class="user-role">{{ adminAuthStore.admin.role || 'Super Admin' }}</span>
          </div>
        </div>

        <!-- Logout Button -->
        <button class="btn-secondary btn-sm" @click="handleLogout" title="Keluar">
          <v-icon icon="mdi-logout" size="14" class="mr-1 d-none d-sm-inline"></v-icon>
          <span>Keluar</span>
        </button>
      </div>
    </header>

    <!-- Body Layout: Sticky Sidebar + Scrollable Content -->
    <div class="shadcn-body">
      <!-- Fixed Height & Sticky Sidebar Navigation -->
      <aside class="shadcn-sidebar" :class="{ 'is-open': sidebarOpen }">
        <div class="sidebar-inner">
          <div class="sidebar-section">
            <div class="sidebar-heading">Menu Utama</div>
            <nav class="sidebar-nav">
              <button
                class="nav-item"
                :class="{ 'is-active': activeSection === 'overview' }"
                @click="setSection('overview')"
              >
                <v-icon icon="mdi-view-dashboard-outline" size="18"></v-icon>
                <span class="nav-label">Ringkasan Dashboard</span>
              </button>

              <button
                class="nav-item"
                :class="{ 'is-active': activeSection === 'students' }"
                @click="setSection('students')"
              >
                <v-icon icon="mdi-account-school-outline" size="18"></v-icon>
                <span class="nav-label">Kelola Data Siswa</span>
                <span class="nav-count">{{ classesStore.totalStudents }}</span>
              </button>

              <button
                class="nav-item"
                :class="{ 'is-active': activeSection === 'classes' }"
                @click="setSection('classes')"
              >
                <v-icon icon="mdi-school-outline" size="18"></v-icon>
                <span class="nav-label">Kelola Data Kelas</span>
                <span class="nav-count">{{ classesStore.totalPrograms }}</span>
              </button>

              <button
                class="nav-item"
                :class="{ 'is-active': activeSection === 'schedules' }"
                @click="setSection('schedules')"
              >
                <v-icon icon="mdi-calendar-clock-outline" size="18"></v-icon>
                <span class="nav-label">Kelola Data Jadwal</span>
                <span class="nav-count">{{ classesStore.totalSchedules }}</span>
              </button>
            </nav>
          </div>

          <div class="sidebar-bottom-section">
            <div class="sidebar-heading">Pengaturan &amp; Database</div>
            <div class="px-3">
              <button class="btn-destructive-outline btn-sm w-100 justify-start" @click="confirmResetDialog = true">
                <v-icon icon="mdi-restore" size="15" class="mr-2"></v-icon>
                Reset ke Default
              </button>
              <div class="sidebar-footer-text mt-3">
                <span class="font-semibold">Wordish Academic v2.4</span><br />
                SQLite WAL Engine Active
              </div>
            </div>
          </div>
        </div>
      </aside>

      <!-- Sidebar Backdrop on Mobile -->
      <div v-if="sidebarOpen" class="sidebar-backdrop d-lg-none" @click="sidebarOpen = false"></div>

      <!-- Main Content Area (Scrolls independently) -->
      <main class="shadcn-content">
        <div class="content-wrapper">
          <!-- BREADCRUMB COMPONENT (Inside Page Content) -->
          <nav class="page-breadcrumb" aria-label="Breadcrumb">
            <ol class="breadcrumb-list">
              <li class="breadcrumb-item">
                <router-link to="/" class="breadcrumb-link">
                  <v-icon icon="mdi-home-outline" size="14" class="mr-1"></v-icon>
                  Beranda
                </router-link>
              </li>
              <li class="breadcrumb-separator">
                <v-icon icon="mdi-chevron-right" size="14"></v-icon>
              </li>
              <li class="breadcrumb-item">
                <span class="breadcrumb-link" @click="setSection('overview')">Admin Panel</span>
              </li>
              <li class="breadcrumb-separator">
                <v-icon icon="mdi-chevron-right" size="14"></v-icon>
              </li>
              <li class="breadcrumb-item is-active" aria-current="page">
                <span>{{ currentSectionTitle }}</span>
              </li>
            </ol>
          </nav>

          <!-- Page Header Section -->
          <div class="page-header mb-5">
            <div class="page-header-title-box">
              <div class="d-flex align-center ga-2.5 flex-wrap">
                <h1 class="page-title">{{ currentSectionTitle }}</h1>
                <span class="badge badge-secondary text-xs">{{ currentSectionBadge }}</span>
              </div>
              <p class="page-desc text-muted-foreground text-xs mt-1">
                {{ currentSectionDesc }}
              </p>
            </div>

            <!-- Header Action Buttons -->
            <div class="page-header-actions">
              <button
                v-if="activeSection === 'students' || activeSection === 'overview'"
                class="btn-primary btn-sm"
                @click="openCreateStudent"
              >
                <v-icon icon="mdi-account-plus-outline" size="15" class="mr-1.5"></v-icon>
                Tambah Siswa
              </button>

              <button
                v-if="activeSection === 'classes' || activeSection === 'overview'"
                class="btn-secondary btn-sm"
                @click="openCreateProgram"
              >
                <v-icon icon="mdi-plus" size="15" class="mr-1.5"></v-icon>
                Tambah Kelas
              </button>

              <button
                v-if="activeSection === 'schedules' || activeSection === 'overview'"
                class="btn-outline btn-sm"
                @click="openCreateSchedule"
              >
                <v-icon icon="mdi-clock-plus-outline" size="15" class="mr-1.5"></v-icon>
                Tambah Jadwal
              </button>
            </div>
          </div>

          <!-- KPI Metric Cards Grid -->
          <div class="stats-grid mb-6">
            <!-- Card 1: Data Siswa -->
            <div class="shadcn-card stat-card" :class="{ 'is-selected': activeSection === 'students' }" @click="setSection('students')">
              <div class="stat-card-header">
                <span class="stat-title">Total Siswa Terdaftar</span>
                <div class="stat-icon-wrapper">
                  <v-icon icon="mdi-account-group-outline" size="16"></v-icon>
                </div>
              </div>
              <div class="stat-value">{{ classesStore.totalStudents }}</div>
              <div class="stat-caption">
                <span class="text-success font-medium">{{ classesStore.activeStudentsCount }} aktif</span> dari 3 bahasa
              </div>
            </div>

            <!-- Card 2: Program Kelas -->
            <div class="shadcn-card stat-card" :class="{ 'is-selected': activeSection === 'classes' }" @click="setSection('classes')">
              <div class="stat-card-header">
                <span class="stat-title">Program Kelas</span>
                <div class="stat-icon-wrapper">
                  <v-icon icon="mdi-school-outline" size="16"></v-icon>
                </div>
              </div>
              <div class="stat-value">{{ classesStore.totalPrograms }}</div>
              <div class="stat-caption">
                <span class="text-success font-medium">{{ classesStore.activeProgramsCount }} program</span> aktif tayang
              </div>
            </div>

            <!-- Card 3: Slot Jadwal -->
            <div class="shadcn-card stat-card" :class="{ 'is-selected': activeSection === 'schedules' }" @click="setSection('schedules')">
              <div class="stat-card-header">
                <span class="stat-title">Slot Jadwal Belajar</span>
                <div class="stat-icon-wrapper">
                  <v-icon icon="mdi-calendar-clock-outline" size="16"></v-icon>
                </div>
              </div>
              <div class="stat-value">{{ classesStore.totalSchedules }}</div>
              <div class="stat-caption">
                Senin s/d Sabtu (Pagi, Sore, Malam)
              </div>
            </div>

            <!-- Card 4: Distribusi & Rata-rata Diskon -->
            <div class="shadcn-card stat-card">
              <div class="stat-card-header">
                <span class="stat-title">Rata-rata Diskon</span>
                <div class="stat-icon-wrapper">
                  <v-icon icon="mdi-tag-outline" size="16"></v-icon>
                </div>
              </div>
              <div class="stat-value">{{ averageDiscount }}%</div>
              <div class="stat-caption d-flex align-center ga-1 flex-wrap mt-1">
                <span class="badge badge-outline text-xxs">Mdr: {{ countByLang('mandarin') }}</span>
                <span class="badge badge-outline text-xxs">Kor: {{ countByLang('korean') }}</span>
                <span class="badge badge-outline text-xxs">Ing: {{ countByLang('english') }}</span>
              </div>
            </div>
          </div>

          <!-- ========================================== -->
          <!-- SECTION 1: OVERVIEW DASHBOARD VIEW        -->
          <!-- ========================================== -->
          <div v-if="activeSection === 'overview'" class="space-y-5">
            <div class="row-two-col">
              <!-- Siswa Terbaru Preview -->
              <div class="shadcn-card p-4">
                <div class="d-flex align-center justify-between mb-3">
                  <div>
                    <h3 class="font-semibold text-sm text-foreground">Siswa Terbaru Masuk</h3>
                    <p class="text-xxs text-muted-foreground mt-0.5">Daftar siswa terbaru di database Wordish</p>
                  </div>
                  <button class="btn-ghost btn-xs text-primary font-medium" @click="setSection('students')">
                    Lihat Semua &rarr;
                  </button>
                </div>

                <div class="table-container">
                  <table class="shadcn-table">
                    <thead>
                      <tr>
                        <th>Nama &amp; Kontak</th>
                        <th>Bahasa &amp; Program</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="st in classesStore.students.slice(0, 5)" :key="st.id">
                        <td>
                          <div class="font-medium text-xs text-foreground">{{ st.name }}</div>
                          <div class="text-xxs text-muted-foreground">{{ st.phone }} &bull; {{ st.email }}</div>
                        </td>
                        <td>
                          <div class="text-xs font-semibold" :class="getLanguageColorClass(st.language)">
                            {{ st.language }}
                          </div>
                          <div class="text-xxs text-muted-foreground text-truncate" style="max-width: 180px;">
                            {{ st.programTitle }}
                          </div>
                        </td>
                        <td>
                          <span class="badge" :class="getStatusBadgeClass(st.status)">
                            {{ st.status }}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <!-- Program Kelas Ringkas Preview -->
              <div class="shadcn-card p-4">
                <div class="d-flex align-center justify-between mb-3">
                  <div>
                    <h3 class="font-semibold text-sm text-foreground">Program Kursus Unggulan</h3>
                    <p class="text-xxs text-muted-foreground mt-0.5">Program aktif dengan diskon dan kuota batch</p>
                  </div>
                  <button class="btn-ghost btn-xs text-primary font-medium" @click="setSection('classes')">
                    Kelola Kelas &rarr;
                  </button>
                </div>

                <div class="table-container">
                  <table class="shadcn-table">
                    <thead>
                      <tr>
                        <th>Program Kelas</th>
                        <th>Biaya / Sesi</th>
                        <th>Batch</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="p in classesStore.programs.slice(0, 5)" :key="p.id">
                        <td>
                          <div class="font-medium text-xs text-foreground">{{ p.title }}</div>
                          <div class="text-xxs text-muted-foreground">{{ p.level }} &bull; {{ p.duration }}</div>
                        </td>
                        <td>
                          <div class="text-xs font-semibold text-foreground">{{ formatRupiah(p.price) }}</div>
                          <div v-if="p.originalPrice > p.price" class="text-xxs text-muted-foreground text-decoration-line-through">
                            {{ formatRupiah(p.originalPrice) }}
                          </div>
                        </td>
                        <td>
                          <span class="badge badge-outline text-xxs font-medium">{{ p.nextBatch }}</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <!-- ========================================== -->
          <!-- SECTION 2: KELOLA DATA SISWA              -->
          <!-- ========================================== -->
          <div v-if="activeSection === 'students'" class="space-y-4">
            <div class="shadcn-card">
              <!-- Single-line Datatable Filter Toolbar -->
              <div class="datatable-toolbar">
                <div class="filter-row-single-line">
                  <!-- Search Input -->
                  <div class="search-input-wrapper">
                    <v-icon icon="mdi-magnify" size="15" class="search-icon"></v-icon>
                    <input
                      v-model="studentSearch"
                      type="text"
                      placeholder="Cari nama siswa, WhatsApp, email..."
                      class="input-shadcn"
                    />
                  </div>

                  <!-- Language Filter -->
                  <div class="filter-select-wrapper">
                    <select v-model="studentLangFilter" class="select-shadcn">
                      <option value="all">Semua Bahasa</option>
                      <option value="Mandarin">Bahasa Mandarin</option>
                      <option value="Korea">Bahasa Korea</option>
                      <option value="Inggris">Bahasa Inggris</option>
                    </select>
                  </div>

                  <!-- Status Filter -->
                  <div class="filter-select-wrapper">
                    <select v-model="studentStatusFilter" class="select-shadcn">
                      <option value="all">Semua Status</option>
                      <option value="Aktif">Status: Aktif</option>
                      <option value="Cuti">Status: Cuti</option>
                      <option value="Selesai">Status: Selesai</option>
                    </select>
                  </div>

                  <!-- Action Button -->
                  <div class="filter-action-wrapper ml-auto">
                    <button class="btn-primary btn-sm" @click="openCreateStudent">
                      <v-icon icon="mdi-plus" size="15" class="mr-1"></v-icon>
                      Tambah Siswa
                    </button>
                  </div>
                </div>
              </div>

              <!-- Table Siswa -->
              <div class="table-container" v-if="filteredStudents.length > 0">
                <table class="shadcn-table">
                  <thead>
                    <tr>
                      <th>Nama &amp; Kontak</th>
                      <th>Bahasa</th>
                      <th>Program &amp; Format</th>
                      <th>Jadwal Terdaftar</th>
                      <th>Status</th>
                      <th>Catatan</th>
                      <th class="text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="st in filteredStudents" :key="st.id">
                      <td>
                        <div class="d-flex align-center ga-2">
                          <div class="avatar-circle">
                            {{ st.name.charAt(0) }}
                          </div>
                          <div>
                            <div class="font-medium text-xs text-foreground">{{ st.name }}</div>
                            <div class="text-xxs text-muted-foreground">{{ st.phone }}</div>
                            <div class="text-xxs text-muted-foreground">{{ st.email }}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span class="badge" :class="getLanguageBadgeClass(st.language)">
                          {{ st.language }}
                        </span>
                      </td>
                      <td>
                        <div class="font-medium text-xs text-foreground">{{ st.programTitle }}</div>
                        <div class="text-xxs text-muted-foreground mt-0.5">{{ st.classMode }}</div>
                      </td>
                      <td>
                        <div class="text-xs text-foreground font-medium">{{ st.schedule }}</div>
                      </td>
                      <td>
                        <span class="badge" :class="getStatusBadgeClass(st.status)">
                          {{ st.status }}
                        </span>
                      </td>
                      <td>
                        <div class="text-xs text-muted-foreground text-truncate" style="max-width: 150px;" :title="st.notes">
                          {{ st.notes || '-' }}
                        </div>
                      </td>
                      <td class="text-right">
                        <div class="d-inline-flex align-center ga-1">
                          <button class="icon-btn-sm" @click="openEditStudent(st)" title="Edit Siswa">
                            <v-icon icon="mdi-pencil-outline" size="13"></v-icon>
                          </button>
                          <button class="icon-btn-sm text-destructive" @click="promptDelete('student', st)" title="Hapus Siswa">
                            <v-icon icon="mdi-delete-outline" size="13"></v-icon>
                          </button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div v-else class="empty-state">
                <v-icon icon="mdi-account-search-outline" size="40" class="text-muted-foreground mb-2"></v-icon>
                <h4 class="font-medium text-sm text-foreground">Tidak ada data siswa ditemukan</h4>
                <p class="text-xs text-muted-foreground mt-1">Coba sesuaikan kata kunci pencarian atau tambah data baru.</p>
                <button class="btn-primary btn-sm mt-3" @click="openCreateStudent">Tambah Siswa Pertama</button>
              </div>

              <!-- Table Footer -->
              <div class="table-footer">
                <span>Menampilkan <strong>{{ filteredStudents.length }}</strong> dari {{ classesStore.totalStudents }} data siswa</span>
                <span class="font-mono text-xxs">SQLite Table: students</span>
              </div>
            </div>
          </div>

          <!-- ========================================== -->
          <!-- SECTION 3: KELOLA DATA KELAS (PROGRAMS)   -->
          <!-- ========================================== -->
          <div v-if="activeSection === 'classes'" class="space-y-4">
            <div class="shadcn-card">
              <!-- Single-line Datatable Filter Toolbar -->
              <div class="datatable-toolbar">
                <div class="filter-row-single-line">
                  <div class="search-input-wrapper">
                    <v-icon icon="mdi-magnify" size="15" class="search-icon"></v-icon>
                    <input
                      v-model="programSearch"
                      type="text"
                      placeholder="Cari program kelas, level, batch..."
                      class="input-shadcn"
                    />
                  </div>

                  <div class="filter-select-wrapper">
                    <select v-model="programLangFilter" class="select-shadcn">
                      <option value="all">Semua Bahasa</option>
                      <option value="mandarin">Bahasa Mandarin</option>
                      <option value="korean">Bahasa Korea</option>
                      <option value="english">Bahasa Inggris</option>
                    </select>
                  </div>

                  <div class="filter-select-wrapper">
                    <select v-model="programStatusFilter" class="select-shadcn">
                      <option value="all">Semua Status</option>
                      <option value="active">Status: Aktif</option>
                      <option value="inactive">Status: Nonaktif</option>
                    </select>
                  </div>

                  <div class="filter-action-wrapper ml-auto">
                    <button class="btn-primary btn-sm" @click="openCreateProgram">
                      <v-icon icon="mdi-plus" size="15" class="mr-1"></v-icon>
                      Tambah Kelas
                    </button>
                  </div>
                </div>
              </div>

              <!-- Table Kelas -->
              <div class="table-container" v-if="filteredPrograms.length > 0">
                <table class="shadcn-table">
                  <thead>
                    <tr>
                      <th>Program Kelas</th>
                      <th>Bahasa</th>
                      <th>Durasi &amp; Format</th>
                      <th>Biaya Kursus</th>
                      <th>Next Batch</th>
                      <th class="text-center">Status</th>
                      <th class="text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="prog in filteredPrograms" :key="prog.id">
                      <td style="min-width: 220px;">
                        <div class="d-flex align-center ga-1.5 mb-0.5">
                          <span v-if="prog.badge" class="badge badge-primary text-xxs">
                            {{ prog.badge }}
                          </span>
                          <span class="font-medium text-xs text-foreground">{{ prog.title }}</span>
                        </div>
                        <div class="text-xxs text-muted-foreground">{{ prog.level }}</div>
                      </td>
                      <td>
                        <span class="badge badge-outline text-xs capitalize">
                          {{ getLanguageMeta(prog.languageId).label }}
                        </span>
                      </td>
                      <td>
                        <div class="text-xs text-foreground font-medium">{{ prog.duration }}</div>
                        <div class="text-xxs text-muted-foreground">{{ prog.mode }}</div>
                      </td>
                      <td>
                        <div class="font-semibold text-xs text-foreground">{{ formatRupiah(prog.price) }}</div>
                        <div v-if="prog.originalPrice > prog.price" class="text-xxs text-muted-foreground text-decoration-line-through">
                          {{ formatRupiah(prog.originalPrice) }} ({{ prog.discountPercent }}% off)
                        </div>
                      </td>
                      <td>
                        <span class="badge badge-outline text-xs">{{ prog.nextBatch }}</span>
                      </td>
                      <td class="text-center">
                        <button
                          class="badge cursor-pointer"
                          :class="prog.isActive !== false ? 'badge-success' : 'badge-secondary'"
                          @click="handleToggleStatus(prog)"
                          title="Klik untuk ubah status"
                        >
                          {{ prog.isActive !== false ? 'Aktif' : 'Nonaktif' }}
                        </button>
                      </td>
                      <td class="text-right">
                        <div class="d-inline-flex align-center ga-1">
                          <button class="icon-btn-sm" @click="handleDuplicateProgram(prog)" title="Duplikat Program">
                            <v-icon icon="mdi-content-copy" size="13"></v-icon>
                          </button>
                          <button class="icon-btn-sm" @click="openEditProgram(prog)" title="Edit Program">
                            <v-icon icon="mdi-pencil-outline" size="13"></v-icon>
                          </button>
                          <button class="icon-btn-sm text-destructive" @click="promptDelete('program', prog)" title="Hapus Program">
                            <v-icon icon="mdi-delete-outline" size="13"></v-icon>
                          </button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div v-else class="empty-state">
                <v-icon icon="mdi-school-outline" size="40" class="text-muted-foreground mb-2"></v-icon>
                <h4 class="font-medium text-sm text-foreground">Tidak ada program kelas</h4>
                <p class="text-xs text-muted-foreground mt-1">Sesuaikan filter atau tambahkan program baru.</p>
                <button class="btn-primary btn-sm mt-3" @click="openCreateProgram">Tambah Program Kelas</button>
              </div>

              <div class="table-footer">
                <span>Menampilkan <strong>{{ filteredPrograms.length }}</strong> dari {{ classesStore.totalPrograms }} program kelas</span>
                <span class="font-mono text-xxs">SQLite Table: programs</span>
              </div>
            </div>
          </div>

          <!-- ========================================== -->
          <!-- SECTION 4: KELOLA DATA JADWAL (SCHEDULES) -->
          <!-- ========================================== -->
          <div v-if="activeSection === 'schedules'" class="space-y-4">
            <div class="shadcn-card">
              <!-- Single-line Datatable Filter Toolbar -->
              <div class="datatable-toolbar">
                <div class="filter-row-single-line">
                  <div class="search-input-wrapper">
                    <v-icon icon="mdi-magnify" size="15" class="search-icon"></v-icon>
                    <input
                      v-model="scheduleSearch"
                      type="text"
                      placeholder="Cari jam, nama kelas, atau fokus materi..."
                      class="input-shadcn"
                    />
                  </div>

                  <div class="filter-select-wrapper">
                    <select v-model="scheduleCategoryFilter" class="select-shadcn">
                      <option value="all">Semua Kategori</option>
                      <option value="Kids & Junior">Kids &amp; Junior</option>
                      <option value="Teen & Adult">Teen &amp; Adult</option>
                      <option value="Intensif Kerja LN">Intensif Kerja LN</option>
                    </select>
                  </div>

                  <div class="filter-action-wrapper ml-auto">
                    <button class="btn-primary btn-sm" @click="openCreateSchedule">
                      <v-icon icon="mdi-plus" size="15" class="mr-1"></v-icon>
                      Tambah Jadwal
                    </button>
                  </div>
                </div>
              </div>

              <!-- Table Jadwal -->
              <div class="table-container" v-if="filteredSchedules.length > 0">
                <table class="shadcn-table">
                  <thead>
                    <tr>
                      <th>Jam (WIB)</th>
                      <th>Nama Kelas &amp; Fokus</th>
                      <th>Bahasa</th>
                      <th>Kategori</th>
                      <th>Hari &amp; Format</th>
                      <th>Kuota Kursi</th>
                      <th class="text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="sched in filteredSchedules" :key="sched.id">
                      <td class="font-mono font-semibold text-xs text-primary text-nowrap">
                        {{ sched.time }} WIB
                      </td>
                      <td style="min-width: 200px;">
                        <div class="font-medium text-xs text-foreground">{{ sched.className }}</div>
                        <div class="text-xxs text-muted-foreground text-truncate" style="max-width: 240px;">
                          {{ sched.focus }}
                        </div>
                      </td>
                      <td>
                        <span class="badge badge-outline text-xs">
                          {{ sched.language }}
                        </span>
                      </td>
                      <td>
                        <span class="badge badge-secondary text-xs">
                          {{ sched.category }}
                        </span>
                      </td>
                      <td>
                        <div class="text-xs font-medium text-foreground">{{ sched.days }}</div>
                        <div class="text-xxs text-muted-foreground">{{ sched.mode }}</div>
                      </td>
                      <td>
                        <span class="badge badge-warning text-xs">
                          {{ sched.quota }}
                        </span>
                      </td>
                      <td class="text-right">
                        <div class="d-inline-flex align-center ga-1">
                          <button class="icon-btn-sm" @click="openEditSchedule(sched)" title="Edit Jadwal">
                            <v-icon icon="mdi-pencil-outline" size="13"></v-icon>
                          </button>
                          <button class="icon-btn-sm text-destructive" @click="promptDelete('schedule', sched)" title="Hapus Jadwal">
                            <v-icon icon="mdi-delete-outline" size="13"></v-icon>
                          </button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div v-else class="empty-state">
                <v-icon icon="mdi-calendar-clock-outline" size="40" class="text-muted-foreground mb-2"></v-icon>
                <h4 class="font-medium text-sm text-foreground">Tidak ada jadwal ditemukan</h4>
                <p class="text-xs text-muted-foreground mt-1">Sesuaikan filter atau buat slot jadwal kelas baru.</p>
                <button class="btn-primary btn-sm mt-3" @click="openCreateSchedule">Tambah Jadwal Baru</button>
              </div>

              <div class="table-footer">
                <span>Menampilkan <strong>{{ filteredSchedules.length }}</strong> dari {{ classesStore.totalSchedules }} slot jadwal</span>
                <span class="font-mono text-xxs">SQLite Table: batch_schedules</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>

    <!-- ========================================== -->
    <!-- DIALOG FORM: KELOLA SISWA (SHADCN MODAL)   -->
    <!-- ========================================== -->
    <v-dialog v-model="studentDialog" max-width="580" persistent>
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">{{ isEditingStudent ? 'Edit Data Siswa' : 'Tambah Siswa Baru' }}</h3>
            <p class="modal-desc">Simpan profil siswa, program kursus, dan waktu kelas aktif di database.</p>
          </div>
          <button class="icon-btn-sm" @click="studentDialog = false">
            <v-icon icon="mdi-close" size="15"></v-icon>
          </button>
        </div>

        <form @submit.prevent="saveStudent" class="modal-body space-y-3">
          <div>
            <label class="form-label">Nama Lengkap Siswa *</label>
            <input v-model="studentForm.name" type="text" class="input-shadcn" placeholder="Contoh: Ni Wayan Dewi" required />
          </div>

          <div class="row-two-col">
            <div>
              <label class="form-label">Nomor WhatsApp *</label>
              <input v-model="studentForm.phone" type="tel" class="input-shadcn" placeholder="08xxxxxxxxxx" required />
            </div>
            <div>
              <label class="form-label">Email Siswa *</label>
              <input v-model="studentForm.email" type="email" class="input-shadcn" placeholder="siswa@email.com" required />
            </div>
          </div>

          <div class="row-two-col">
            <div>
              <label class="form-label">Pilihan Bahasa</label>
              <select v-model="studentForm.language" class="select-shadcn">
                <option value="Mandarin">Bahasa Mandarin</option>
                <option value="Korea">Bahasa Korea</option>
                <option value="Inggris">Bahasa Inggris</option>
              </select>
            </div>
            <div>
              <label class="form-label">Format Kelas</label>
              <select v-model="studentForm.classMode" class="select-shadcn">
                <option value="Regular Class">Regular Class (Grup)</option>
                <option value="Semi-Private">Semi-Private (2-3 Org)</option>
                <option value="Private Class">Private Class (1-on-1)</option>
                <option value="Online Class">Online Class (Zoom)</option>
              </select>
            </div>
          </div>

          <div>
            <label class="form-label">Program Kursus Terdaftar</label>
            <input v-model="studentForm.programTitle" type="text" class="input-shadcn" placeholder="Nama program kursus" required />
          </div>

          <div class="row-two-col">
            <div>
              <label class="form-label">Slot Jadwal Belajar</label>
              <input v-model="studentForm.schedule" type="text" class="input-shadcn" placeholder="18.00 - 19.00 WIB (Senin - Sabtu)" required />
            </div>
            <div>
              <label class="form-label">Status Siswa</label>
              <select v-model="studentForm.status" class="select-shadcn">
                <option value="Aktif">Aktif</option>
                <option value="Cuti">Cuti</option>
                <option value="Selesai">Selesai</option>
              </select>
            </div>
          </div>

          <div>
            <label class="form-label">Catatan Tambahan (Opsional)</label>
            <textarea v-model="studentForm.notes" rows="2" class="input-shadcn" placeholder="Target beasiswa, catatan level, dll..."></textarea>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn-ghost btn-sm" @click="studentDialog = false">Batal</button>
            <button type="submit" class="btn-primary btn-sm" :disabled="classesStore.saving">
              {{ classesStore.saving ? 'Menyimpan...' : (isEditingStudent ? 'Perbarui Data' : 'Simpan Siswa') }}
            </button>
          </div>
        </form>
      </div>
    </v-dialog>

    <!-- ========================================== -->
    <!-- DIALOG FORM: KELOLA KELAS / PROGRAM       -->
    <!-- ========================================== -->
    <v-dialog v-model="programDialog" max-width="680" persistent>
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">{{ isEditingProgram ? 'Edit Program Kelas' : 'Tambah Program Kelas Baru' }}</h3>
            <p class="modal-desc">Atur nama program, kurikulum, harga promo, dan jadwal batch pelatihan.</p>
          </div>
          <button class="icon-btn-sm" @click="programDialog = false">
            <v-icon icon="mdi-close" size="15"></v-icon>
          </button>
        </div>

        <form @submit.prevent="saveProgram" class="modal-body space-y-3">
          <div class="row-two-col">
            <div>
              <label class="form-label">Bahasa Asing *</label>
              <select v-model="programForm.languageId" class="select-shadcn" required>
                <option value="mandarin">Bahasa Mandarin</option>
                <option value="korean">Bahasa Korea</option>
                <option value="english">Bahasa Inggris</option>
              </select>
            </div>
            <div>
              <label class="form-label">Level / Tingkatan *</label>
              <input v-model="programForm.level" type="text" class="input-shadcn" placeholder="Dasar &bull; HSK 1" required />
            </div>
          </div>

          <div>
            <label class="form-label">Nama Program Kelas *</label>
            <input v-model="programForm.title" type="text" class="input-shadcn" placeholder="Contoh: Mandarin Komprehensif HSK 1" required />
          </div>

          <div class="row-two-col">
            <div>
              <label class="form-label">Durasi Pelatihan</label>
              <input v-model="programForm.duration" type="text" class="input-shadcn" placeholder="2 Bulan (24 Sesi)" required />
            </div>
            <div>
              <label class="form-label">Format / Lokasi Kelas</label>
              <input v-model="programForm.mode" type="text" class="input-shadcn" placeholder="Wordish Center &bull; Maks 6 Murid" required />
            </div>
          </div>

          <div class="row-two-col">
            <div>
              <label class="form-label">Harga Coret (Rp)</label>
              <input v-model.number="programForm.originalPrice" type="number" class="input-shadcn" placeholder="1500000" />
            </div>
            <div>
              <label class="form-label">Harga Promo Tayang (Rp) *</label>
              <input v-model.number="programForm.price" type="number" class="input-shadcn" placeholder="1050000" required />
            </div>
          </div>

          <div class="row-two-col">
            <div>
              <label class="form-label">Badge Label (Opsional)</label>
              <input v-model="programForm.badge" type="text" class="input-shadcn" placeholder="Paling Populer / Best Value" />
            </div>
            <div>
              <label class="form-label">Jadwal Batch Selanjutnya</label>
              <input v-model="programForm.nextBatch" type="text" class="input-shadcn" placeholder="Batch 3 Maret 2026" required />
            </div>
          </div>

          <div>
            <label class="form-label">Ringkasan / Summary Program</label>
            <textarea v-model="programForm.summary" rows="2" class="input-shadcn" placeholder="Deskripsi singkat kurikulum kelas..." required></textarea>
          </div>

          <div>
            <label class="form-label">Fitur / Poin Keunggulan (pisahkan dengan baris baru)</label>
            <textarea v-model="programFormFeaturesText" rows="3" class="input-shadcn" placeholder="Setiap baris adalah satu poin keunggulan"></textarea>
          </div>

          <div class="d-flex align-center ga-2 pt-1">
            <input type="checkbox" id="is_active_check" v-model="programForm.isActive" class="checkbox-shadcn" />
            <label for="is_active_check" class="text-xs font-medium text-foreground cursor-pointer">
              Aktifkan program ini (langsung tampil di katalog publik)
            </label>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn-ghost btn-sm" @click="programDialog = false">Batal</button>
            <button type="submit" class="btn-primary btn-sm" :disabled="classesStore.saving">
              {{ classesStore.saving ? 'Menyimpan...' : (isEditingProgram ? 'Perbarui Program' : 'Simpan Program') }}
            </button>
          </div>
        </form>
      </div>
    </v-dialog>

    <!-- ========================================== -->
    <!-- DIALOG FORM: KELOLA JADWAL (SCHEDULES)    -->
    <!-- ========================================== -->
    <v-dialog v-model="scheduleDialog" max-width="580" persistent>
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">{{ isEditingSchedule ? 'Edit Jadwal Kelas' : 'Tambah Jadwal Kelas Baru' }}</h3>
            <p class="modal-desc">Kelola alokasi jam belajar, bahasa, target usia, dan batas kuota peserta.</p>
          </div>
          <button class="icon-btn-sm" @click="scheduleDialog = false">
            <v-icon icon="mdi-close" size="15"></v-icon>
          </button>
        </div>

        <form @submit.prevent="saveSchedule" class="modal-body space-y-3">
          <div class="row-two-col">
            <div>
              <label class="form-label">Jam Belajar *</label>
              <input v-model="scheduleForm.time" type="text" class="input-shadcn" placeholder="18.00 - 19.00" required />
            </div>
            <div>
              <label class="form-label">Bahasa Asing *</label>
              <select v-model="scheduleForm.language" class="select-shadcn" required>
                <option value="Mandarin">Mandarin</option>
                <option value="Korea">Korea</option>
                <option value="Inggris">Inggris</option>
              </select>
            </div>
          </div>

          <div>
            <label class="form-label">Nama Slot Kelas *</label>
            <input v-model="scheduleForm.className" type="text" class="input-shadcn" placeholder="Mandarin Teen & Adult" required />
          </div>

          <div class="row-two-col">
            <div>
              <label class="form-label">Kategori</label>
              <select v-model="scheduleForm.category" class="select-shadcn">
                <option value="Kids & Junior">Kids &amp; Junior</option>
                <option value="Teen & Adult">Teen &amp; Adult</option>
                <option value="Intensif Kerja LN">Intensif Kerja LN</option>
              </select>
            </div>
            <div>
              <label class="form-label">Hari Pelaksanaan</label>
              <input v-model="scheduleForm.days" type="text" class="input-shadcn" placeholder="Senin s/d Sabtu" required />
            </div>
          </div>

          <div>
            <label class="form-label">Fokus Pembelajaran</label>
            <input v-model="scheduleForm.focus" type="text" class="input-shadcn" placeholder="Percakapan harian, HSK, atau tes EPS-TOPIK" required />
          </div>

          <div class="row-two-col">
            <div>
              <label class="form-label">Format Belajar</label>
              <input v-model="scheduleForm.mode" type="text" class="input-shadcn" placeholder="Offline &bull; Semi-Private" required />
            </div>
            <div>
              <label class="form-label">Kapasitas / Kuota Kursi</label>
              <input v-model="scheduleForm.quota" type="text" class="input-shadcn" placeholder="Tersisa 2 Kursi" required />
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn-ghost btn-sm" @click="scheduleDialog = false">Batal</button>
            <button type="submit" class="btn-primary btn-sm" :disabled="classesStore.saving">
              {{ classesStore.saving ? 'Menyimpan...' : (isEditingSchedule ? 'Perbarui Jadwal' : 'Simpan Jadwal') }}
            </button>
          </div>
        </form>
      </div>
    </v-dialog>

    <!-- ========================================== -->
    <!-- DIALOG KONFIRMASI HAPUS                    -->
    <!-- ========================================== -->
    <v-dialog v-model="deleteDialog" max-width="400">
      <div class="modal-card">
        <div class="modal-body pa-5 text-center">
          <div class="avatar-circle mx-auto mb-3 bg-destructive-light text-destructive">
            <v-icon icon="mdi-alert-outline" size="22"></v-icon>
          </div>
          <h3 class="font-semibold text-sm text-foreground">Hapus Data Ini?</h3>
          <p class="text-xs text-muted-foreground mt-1 mb-4">
            Apakah Anda yakin ingin menghapus <strong>{{ deleteTarget?.label }}</strong>? Data akan dihapus permanen dari SQLite.
          </p>

          <div class="d-flex align-center justify-center ga-2">
            <button class="btn-ghost btn-sm" @click="deleteDialog = false">Batal</button>
            <button class="btn-destructive btn-sm" @click="confirmDelete" :disabled="classesStore.saving">
              {{ classesStore.saving ? 'Menghapus...' : 'Ya, Hapus Data' }}
            </button>
          </div>
        </div>
      </div>
    </v-dialog>

    <!-- ========================================== -->
    <!-- DIALOG KONFIRMASI RESET DEFAULT            -->
    <!-- ========================================== -->
    <v-dialog v-model="confirmResetDialog" max-width="420">
      <div class="modal-card">
        <div class="modal-body pa-5 text-center">
          <div class="avatar-circle mx-auto mb-3 bg-warning-light text-warning">
            <v-icon icon="mdi-database-refresh-outline" size="22"></v-icon>
          </div>
          <h3 class="font-semibold text-sm text-foreground">Kembalikan ke Data Awal?</h3>
          <p class="text-xs text-muted-foreground mt-1 mb-4">
            Tindakan ini akan mengembalikan seluruh data siswa, program kelas, dan jadwal ke data awal resmi Wordish.
          </p>

          <div class="d-flex align-center justify-center ga-2">
            <button class="btn-ghost btn-sm" @click="confirmResetDialog = false">Batal</button>
            <button class="btn-destructive btn-sm" @click="handleResetDefaults" :disabled="classesStore.saving">
              {{ classesStore.saving ? 'Mereset...' : 'Reset Default' }}
            </button>
          </div>
        </div>
      </div>
    </v-dialog>

    <!-- Global Toast / Snackbar Feedback -->
    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3000" location="bottom right">
      {{ snackbar.text }}
    </v-snackbar>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useClassesStore } from '../stores/classes'
import { useAdminAuthStore } from '../stores/adminAuth'

const router = useRouter()
const classesStore = useClassesStore()
const adminAuthStore = useAdminAuthStore()

const sidebarOpen = ref(false)
const activeSection = ref('overview')

async function handleLogout() {
  await adminAuthStore.logout()
  router.replace({ name: 'AdminLogin' })
}

function setSection(section) {
  activeSection.value = section
  sidebarOpen.value = false
}

onMounted(() => {
  classesStore.fetchAll()
})

// --- Section Header Data ---
const currentSectionTitle = computed(() => {
  switch (activeSection.value) {
    case 'students':
      return 'Kelola Data Siswa'
    case 'classes':
      return 'Kelola Data Kelas'
    case 'schedules':
      return 'Kelola Data Jadwal'
    default:
      return 'Ringkasan Dashboard'
  }
})

const currentSectionBadge = computed(() => {
  switch (activeSection.value) {
    case 'students':
      return `${classesStore.totalStudents} Siswa Terdaftar`
    case 'classes':
      return `${classesStore.totalPrograms} Program Aktif`
    case 'schedules':
      return `${classesStore.totalSchedules} Slot Waktu`
    default:
      return 'Sistem Terintegrasi'
  }
})

const currentSectionDesc = computed(() => {
  switch (activeSection.value) {
    case 'students':
      return 'Pantau profil murid, kontak WhatsApp, bahasa yang diambil, serta status keaktifan belajar.'
    case 'classes':
      return 'Tambah, ubah tarif promo, level kurikulum, dan atur visibilitas tayang di katalog utama Wordish.'
    case 'schedules':
      return 'Kelola slot jam belajar, kuota kursi tersisa, dan kategori usia kelas (Kids, Teen, Adult).'
    default:
      return 'Pusat manajemen terpadu akademik Wordish: data siswa, kelas pelatihan, dan jadwal belajar.'
  }
})

// --- Computed KPI ---
function countByLang(langId) {
  return classesStore.programs.filter((p) => p.languageId === langId).length
}

const averageDiscount = computed(() => {
  if (classesStore.programs.length === 0) return 0
  const total = classesStore.programs.reduce((acc, p) => acc + (Number(p.discountPercent) || 0), 0)
  return Math.round(total / classesStore.programs.length)
})

// ========================================================
// 1. DATA SISWA LOGIC
// ========================================================
const studentSearch = ref('')
const studentLangFilter = ref('all')
const studentStatusFilter = ref('all')
const studentDialog = ref(false)
const isEditingStudent = ref(false)
const editingStudentId = ref(null)

const studentForm = reactive({
  name: '',
  email: '',
  phone: '',
  language: 'Mandarin',
  programTitle: 'Mandarin Dasar HSK 1 Komprehensif',
  classMode: 'Regular Class',
  schedule: '18.00 - 19.00 WIB (Senin - Sabtu)',
  status: 'Aktif',
  notes: ''
})

const filteredStudents = computed(() => {
  const q = (studentSearch.value || '').toLowerCase().trim()
  return (classesStore.students || []).filter((st) => {
    const matchLang = studentLangFilter.value === 'all' || st.language === studentLangFilter.value
    const matchStatus = studentStatusFilter.value === 'all' || st.status === studentStatusFilter.value
    const matchSearch =
      !q ||
      st.name.toLowerCase().includes(q) ||
      (st.phone || '').includes(q) ||
      (st.email || '').toLowerCase().includes(q) ||
      (st.programTitle || '').toLowerCase().includes(q)
    return matchLang && matchStatus && matchSearch
  })
})

function openCreateStudent() {
  isEditingStudent.value = false
  editingStudentId.value = null
  Object.assign(studentForm, {
    name: '',
    email: '',
    phone: '',
    language: 'Mandarin',
    programTitle: classesStore.programs[0]?.title || 'Mandarin Dasar HSK 1 Komprehensif',
    classMode: 'Regular Class',
    schedule: '18.00 - 19.00 WIB (Senin - Sabtu)',
    status: 'Aktif',
    notes: ''
  })
  studentDialog.value = true
}

function openEditStudent(st) {
  isEditingStudent.value = true
  editingStudentId.value = st.id
  Object.assign(studentForm, {
    name: st.name,
    email: st.email,
    phone: st.phone,
    language: st.language,
    programTitle: st.programTitle,
    classMode: st.classMode,
    schedule: st.schedule,
    status: st.status,
    notes: st.notes || ''
  })
  studentDialog.value = true
}

async function saveStudent() {
  try {
    if (isEditingStudent.value) {
      await classesStore.updateStudent(editingStudentId.value, { ...studentForm })
      notify('Data siswa berhasil diperbarui', 'success')
    } else {
      await classesStore.addStudent({ ...studentForm })
      notify('Siswa baru berhasil didaftarkan', 'success')
    }
    studentDialog.value = false
  } catch (err) {
    notify(err.message || 'Gagal menyimpan data siswa', 'error')
  }
}

// ========================================================
// 2. DATA KELAS / PROGRAMS LOGIC
// ========================================================
const programSearch = ref('')
const programLangFilter = ref('all')
const programStatusFilter = ref('all')
const programDialog = ref(false)
const isEditingProgram = ref(false)
const editingProgramId = ref(null)
const programFormFeaturesText = ref('')

const programForm = reactive({
  languageId: 'mandarin',
  title: '',
  level: '',
  duration: '',
  mode: '',
  originalPrice: 0,
  price: 0,
  badge: '',
  badgeColor: 'accent',
  summary: '',
  features: [],
  nextBatch: '',
  isActive: true
})

const filteredPrograms = computed(() => {
  const q = (programSearch.value || '').toLowerCase().trim()
  return (classesStore.programs || []).filter((p) => {
    const matchLang = programLangFilter.value === 'all' || p.languageId === programLangFilter.value
    const isActive = p.isActive !== false
    const matchStatus =
      programStatusFilter.value === 'all' ||
      (programStatusFilter.value === 'active' && isActive) ||
      (programStatusFilter.value === 'inactive' && !isActive)
    const matchSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      (p.level || '').toLowerCase().includes(q) ||
      (p.nextBatch || '').toLowerCase().includes(q) ||
      (p.summary || '').toLowerCase().includes(q)
    return matchLang && matchStatus && matchSearch
  })
})

function openCreateProgram() {
  isEditingProgram.value = false
  editingProgramId.value = null
  Object.assign(programForm, {
    languageId: 'mandarin',
    title: '',
    level: 'Dasar • Pemula',
    duration: '2-3 Bulan (24 Sesi)',
    mode: 'Wordish Center / Online',
    originalPrice: 1500000,
    price: 1050000,
    badge: 'Program Baru',
    badgeColor: 'accent',
    summary: '',
    features: [],
    nextBatch: 'Batch 3 Maret 2026',
    isActive: true
  })
  programFormFeaturesText.value = 'Maksimal 6 murid per kelas\nBuku modul & materi resmi\nSertifikat kelulusan fisik & digital'
  programDialog.value = true
}

function openEditProgram(p) {
  isEditingProgram.value = true
  editingProgramId.value = p.id
  Object.assign(programForm, {
    languageId: p.languageId,
    title: p.title,
    level: p.level,
    duration: p.duration,
    mode: p.mode,
    originalPrice: p.originalPrice,
    price: p.price,
    badge: p.badge || '',
    badgeColor: p.badgeColor || 'accent',
    summary: p.summary,
    features: Array.isArray(p.features) ? [...p.features] : [],
    nextBatch: p.nextBatch,
    isActive: p.isActive !== false
  })
  programFormFeaturesText.value = (programForm.features || []).join('\n')
  programDialog.value = true
}

async function saveProgram() {
  try {
    const features = programFormFeaturesText.value
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)

    const payload = {
      ...programForm,
      features
    }

    if (isEditingProgram.value) {
      await classesStore.updateProgram(editingProgramId.value, payload)
      notify('Program kelas berhasil diperbarui', 'success')
    } else {
      await classesStore.addProgram(payload)
      notify('Program kelas baru berhasil dibuat', 'success')
    }
    programDialog.value = false
  } catch (err) {
    notify(err.message || 'Gagal menyimpan program kelas', 'error')
  }
}

async function handleToggleStatus(prog) {
  try {
    const updated = await classesStore.toggleProgramStatus(prog.id)
    notify(
      `Status "${prog.title}" diubah menjadi ${updated.isActive ? 'Aktif' : 'Nonaktif'}`,
      'info'
    )
  } catch (err) {
    notify(err.message || 'Gagal mengubah status', 'error')
  }
}

async function handleDuplicateProgram(prog) {
  try {
    await classesStore.duplicateProgram(prog.id)
    notify(`Salinan "${prog.title}" berhasil dibuat`, 'success')
  } catch (err) {
    notify(err.message || 'Gagal menduplikasi program', 'error')
  }
}

// ========================================================
// 3. DATA JADWAL LOGIC
// ========================================================
const scheduleSearch = ref('')
const scheduleCategoryFilter = ref('all')
const scheduleDialog = ref(false)
const isEditingSchedule = ref(false)
const editingScheduleId = ref(null)

const scheduleForm = reactive({
  time: '18.00 - 19.00',
  className: '',
  language: 'Mandarin',
  category: 'Teen & Adult',
  categoryBadgeColor: 'teal',
  focus: '',
  days: 'Senin s/d Sabtu',
  mode: 'Offline • Semi-Private',
  quota: 'Tersisa 3 Kursi'
})

const filteredSchedules = computed(() => {
  const q = (scheduleSearch.value || '').toLowerCase().trim()
  return (classesStore.batchSchedules || []).filter((s) => {
    const matchCat = scheduleCategoryFilter.value === 'all' || s.category === scheduleCategoryFilter.value
    const matchSearch =
      !q ||
      s.className.toLowerCase().includes(q) ||
      (s.focus || '').toLowerCase().includes(q) ||
      (s.time || '').includes(q) ||
      (s.language || '').toLowerCase().includes(q)
    return matchCat && matchSearch
  })
})

function openCreateSchedule() {
  isEditingSchedule.value = false
  editingScheduleId.value = null
  Object.assign(scheduleForm, {
    time: '18.00 - 19.00',
    className: '',
    language: 'Mandarin',
    category: 'Teen & Adult',
    categoryBadgeColor: 'teal',
    focus: 'Percakapan harian & kosakata HSK',
    days: 'Senin s/d Sabtu',
    mode: 'Offline • Regular',
    quota: 'Tersisa 4 Kursi'
  })
  scheduleDialog.value = true
}

function openEditSchedule(sched) {
  isEditingSchedule.value = true
  editingScheduleId.value = sched.id
  Object.assign(scheduleForm, {
    time: sched.time,
    className: sched.className,
    language: sched.language,
    category: sched.category,
    categoryBadgeColor: sched.categoryBadgeColor || 'teal',
    focus: sched.focus,
    days: sched.days,
    mode: sched.mode,
    quota: sched.quota
  })
  scheduleDialog.value = true
}

async function saveSchedule() {
  try {
    if (isEditingSchedule.value) {
      await classesStore.updateSchedule(editingScheduleId.value, { ...scheduleForm })
      notify('Jadwal kelas berhasil diperbarui', 'success')
    } else {
      await classesStore.addSchedule({ ...scheduleForm })
      notify('Slot jadwal baru berhasil ditambahkan', 'success')
    }
    scheduleDialog.value = false
  } catch (err) {
    notify(err.message || 'Gagal menyimpan jadwal', 'error')
  }
}

// ========================================================
// 4. HAPUS & RESET
// ========================================================
const deleteDialog = ref(false)
const deleteTarget = ref(null)
const confirmResetDialog = ref(false)

function promptDelete(type, item) {
  let label = ''
  if (type === 'student') label = `Siswa: ${item.name}`
  else if (type === 'program') label = `Program: ${item.title}`
  else label = `Jadwal: ${item.className} (${item.time} WIB)`

  deleteTarget.value = {
    type,
    id: item.id,
    label
  }
  deleteDialog.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  try {
    if (deleteTarget.value.type === 'student') {
      await classesStore.deleteStudent(deleteTarget.value.id)
      notify('Data siswa berhasil dihapus', 'warning')
    } else if (deleteTarget.value.type === 'program') {
      await classesStore.deleteProgram(deleteTarget.value.id)
      notify('Program kelas berhasil dihapus', 'warning')
    } else {
      await classesStore.deleteSchedule(deleteTarget.value.id)
      notify('Jadwal kelas berhasil dihapus', 'warning')
    }
    deleteDialog.value = false
    deleteTarget.value = null
  } catch (err) {
    notify(err.message || 'Gagal menghapus data', 'error')
  }
}

async function handleResetDefaults() {
  try {
    await classesStore.resetToDefaults()
    confirmResetDialog.value = false
    notify('Database berhasil dikembalikan ke data default', 'info')
  } catch (err) {
    notify(err.message || 'Gagal mereset database', 'error')
  }
}

// --- Helpers & Visual formatting ---
const snackbar = reactive({
  show: false,
  text: '',
  color: 'success'
})

function notify(text, color = 'success') {
  snackbar.text = text
  snackbar.color = color
  snackbar.show = true
}

function getLanguageMeta(langId) {
  if (langId === 'mandarin') return { label: 'Mandarin' }
  if (langId === 'korean') return { label: 'Korea' }
  return { label: 'Inggris' }
}

function getLanguageBadgeClass(lang) {
  if (lang === 'Mandarin') return 'badge-danger-light'
  if (lang === 'Korea') return 'badge-info-light'
  return 'badge-teal-light'
}

function getLanguageColorClass(lang) {
  if (lang === 'Mandarin') return 'text-destructive'
  if (lang === 'Korea') return 'text-primary'
  return 'text-teal'
}

function getStatusBadgeClass(status) {
  if (status === 'Aktif') return 'badge-success'
  if (status === 'Cuti') return 'badge-warning'
  return 'badge-secondary'
}

function formatRupiah(val) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(val || 0)
}
</script>

<style scoped>
/* ========================================================
   SHADCN ADMIN DESIGN SYSTEM — CLEAN, STICKY & REFINED
   ======================================================== */
.shadcn-admin-layout {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f8fafc;
  color: #0f172a;
  overflow: hidden; /* App level overflow handled by main content */
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}

/* TOPBAR */
.shadcn-topbar {
  height: 54px;
  background-color: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  flex-shrink: 0;
  z-index: 30;
}

.topbar-left,
.topbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.brand-badge {
  display: flex;
  align-items: center;
  gap: 8px;
}

.brand-logo-sq {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: linear-gradient(135deg, #004eb2, #0f2c59);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;
  box-shadow: 0 1px 2px rgba(0, 78, 178, 0.2);
}

.brand-info {
  display: flex;
  flex-direction: column;
}

.brand-title {
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.15;
}

.brand-sub {
  font-size: 10px;
  color: #64748b;
  line-height: 1.1;
}

.topbar-divider {
  width: 1px;
  height: 20px;
  background-color: #e2e8f0;
}

.status-indicator-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 8px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 500;
  border: 1px solid #e2e8f0;
}

.status-indicator-badge.is-connected {
  background-color: #f0fdf4;
  color: #166534;
  border-color: #bbf7d0;
}

.status-indicator-badge.is-connected .status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: #22c55e;
}

.status-indicator-badge.is-offline {
  background-color: #fffbeb;
  color: #92400e;
  border-color: #fde68a;
}

.status-indicator-badge.is-offline .status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: #f59e0b;
}

.user-pill {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 3px 8px;
  border-radius: 6px;
  background-color: #f1f5f9;
}

.user-avatar-sm {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: #004eb2;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
}

.user-meta {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 11px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.15;
}

.user-role {
  font-size: 9px;
  color: #64748b;
  line-height: 1.1;
}

/* LAYOUT BODY */
.shadcn-body {
  display: flex;
  flex: 1;
  height: calc(100vh - 54px);
  overflow: hidden;
}

/* FIXED & STICKY SIDEBAR */
.shadcn-sidebar {
  width: 230px;
  height: calc(100vh - 54px);
  position: sticky;
  top: 54px;
  background-color: #ffffff;
  border-right: 1px solid #e2e8f0;
  flex-shrink: 0;
  overflow: hidden;
  z-index: 25;
}

.sidebar-inner {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 14px 0;
  overflow-y: auto;
}

.sidebar-heading {
  padding: 0 14px 8px 14px;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #64748b;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 0 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 7px 10px;
  border-radius: 6px;
  font-size: 12.5px;
  font-weight: 500;
  color: #475569;
  background: transparent;
  border: none;
  cursor: pointer;
  text-align: left;
  transition: all 0.15s ease;
  width: 100%;
}

.nav-item:hover {
  background-color: #f1f5f9;
  color: #0f172a;
}

.nav-item.is-active {
  background-color: #f1f5f9;
  color: #004eb2;
  font-weight: 600;
}

.nav-label {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nav-count {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 9999px;
  background-color: #e2e8f0;
  color: #475569;
}

.nav-item.is-active .nav-count {
  background-color: #dbeafe;
  color: #1e40af;
}

.sidebar-bottom-section {
  border-top: 1px solid #e2e8f0;
  padding-top: 12px;
}

.sidebar-footer-text {
  font-size: 10px;
  color: #94a3b8;
  line-height: 1.35;
}

/* MAIN CONTENT (SCROLLS FREELY) */
.shadcn-content {
  flex: 1;
  height: calc(100vh - 54px);
  overflow-y: auto;
  overflow-x: hidden;
  background-color: #f8fafc;
}

.content-wrapper {
  padding: 20px 24px 40px 24px;
  max-width: 1320px;
  margin: 0 auto;
}

/* BREADCRUMB IN-PAGE */
.page-breadcrumb {
  margin-bottom: 12px;
}

.breadcrumb-list {
  display: flex;
  align-items: center;
  gap: 6px;
  list-style: none;
  padding: 0;
  margin: 0;
  font-size: 12px;
  color: #64748b;
}

.breadcrumb-item {
  display: inline-flex;
  align-items: center;
}

.breadcrumb-link {
  color: #64748b;
  text-decoration: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  transition: color 0.15s ease;
}

.breadcrumb-link:hover {
  color: #004eb2;
}

.breadcrumb-separator {
  color: #cbd5e1;
  display: inline-flex;
  align-items: center;
}

.breadcrumb-item.is-active {
  color: #0f172a;
  font-weight: 600;
}

/* PAGE HEADER */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.page-title {
  font-size: 19px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #0f172a;
  margin: 0;
}

.page-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* STATS GRID */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 14px;
}

.stat-card {
  padding: 14px 16px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.stat-card:hover {
  border-color: #cbd5e1;
  transform: translateY(-1px);
  box-shadow: 0 3px 6px -1px rgba(0, 0, 0, 0.04);
}

.stat-card.is-selected {
  border-color: #004eb2;
  background-color: #fbfdff;
}

.stat-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.stat-title {
  font-size: 11.5px;
  font-weight: 500;
  color: #64748b;
}

.stat-icon-wrapper {
  color: #64748b;
}

.stat-value {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: #0f172a;
}

.stat-caption {
  font-size: 11px;
  color: #64748b;
  margin-top: 3px;
}

/* SHADCN CARD */
.shadcn-card {
  background-color: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
  overflow: hidden;
}

/* DATATABLE SINGLE-LINE FILTER TOOLBAR */
.datatable-toolbar {
  padding: 10px 14px;
  border-bottom: 1px solid #e2e8f0;
  background-color: #ffffff;
}

.filter-row-single-line {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
}

.filter-row-single-line .search-input-wrapper {
  flex: 1;
  max-width: 320px;
  min-width: 200px;
}

.filter-select-wrapper {
  width: 160px;
  flex-shrink: 0;
}

.filter-action-wrapper {
  flex-shrink: 0;
}

/* FORM CONTROLS (SHADCN CLEAN COMPACT) */
.search-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 9px;
  color: #94a3b8;
  pointer-events: none;
}

.input-shadcn,
.select-shadcn {
  height: 32px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 0 9px;
  font-size: 12.5px;
  color: #0f172a;
  background-color: #ffffff;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  width: 100%;
}

.search-input-wrapper .input-shadcn {
  padding-left: 28px;
}

textarea.input-shadcn {
  height: auto;
  padding: 6px 9px;
}

.input-shadcn:focus,
.select-shadcn:focus {
  outline: none;
  border-color: #004eb2;
  box-shadow: 0 0 0 2px rgba(0, 78, 178, 0.12);
}

.checkbox-shadcn {
  accent-color: #004eb2;
  width: 15px;
  height: 15px;
}

.form-label {
  display: block;
  font-size: 11.5px;
  font-weight: 500;
  color: #334155;
  margin-bottom: 3px;
}

/* BUTTONS */
.btn-primary,
.btn-secondary,
.btn-outline,
.btn-ghost,
.btn-destructive,
.btn-destructive-outline {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
  border: 1px solid transparent;
}

.btn-sm {
  height: 32px;
  padding: 0 11px;
  font-size: 12.5px;
}

.btn-xs {
  height: 24px;
  padding: 0 7px;
  font-size: 11px;
}

.btn-primary {
  background-color: #004eb2;
  color: #ffffff;
}

.btn-primary:hover {
  background-color: #003e8f;
}

.btn-secondary {
  background-color: #f1f5f9;
  color: #0f172a;
  border-color: #e2e8f0;
}

.btn-secondary:hover {
  background-color: #e2e8f0;
}

.btn-outline {
  background-color: #ffffff;
  color: #0f172a;
  border-color: #e2e8f0;
}

.btn-outline:hover {
  background-color: #f8fafc;
}

.btn-ghost {
  background-color: transparent;
  color: #475569;
}

.btn-ghost:hover {
  background-color: #f1f5f9;
  color: #0f172a;
}

.btn-destructive {
  background-color: #ef4444;
  color: #ffffff;
}

.btn-destructive:hover {
  background-color: #dc2626;
}

.btn-destructive-outline {
  background-color: transparent;
  color: #ef4444;
  border-color: #fca5a5;
}

.btn-destructive-outline:hover {
  background-color: #fef2f2;
}

.icon-btn {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: transparent;
  border: 1px solid #e2e8f0;
  cursor: pointer;
  color: #475569;
}

.icon-btn-sm {
  width: 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: transparent;
  border: 1px solid #e2e8f0;
  cursor: pointer;
  color: #64748b;
  transition: all 0.15s ease;
}

.icon-btn-sm:hover {
  background-color: #f1f5f9;
  color: #0f172a;
}

/* SHADCN COMPACT TABLE */
.table-container {
  overflow-x: auto;
}

.shadcn-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.shadcn-table th {
  padding: 8px 12px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #64748b;
  background-color: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  white-space: nowrap;
}

.shadcn-table td {
  padding: 9px 12px;
  border-bottom: 1px solid #e2e8f0;
  vertical-align: middle;
}

.shadcn-table tbody tr:hover {
  background-color: #f8fafc;
}

.table-footer {
  padding: 8px 12px;
  border-top: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  color: #64748b;
}

/* BADGES */
.badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 6px;
  border-radius: 9999px;
  font-size: 10.5px;
  font-weight: 500;
  line-height: 1.2;
}

.badge-primary {
  background-color: #004eb2;
  color: #ffffff;
}

.badge-secondary {
  background-color: #f1f5f9;
  color: #334155;
}

.badge-outline {
  background-color: transparent;
  color: #475569;
  border: 1px solid #e2e8f0;
}

.badge-success {
  background-color: #dcfce7;
  color: #15803d;
}

.badge-warning {
  background-color: #fef3c7;
  color: #b45309;
}

.badge-danger-light {
  background-color: #fee2e2;
  color: #b91c1c;
}

.badge-info-light {
  background-color: #e0f2fe;
  color: #0369a1;
}

.badge-teal-light {
  background-color: #ccfbf1;
  color: #0f766e;
}

/* MODAL CARD */
.modal-card {
  background-color: #ffffff;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
}

.modal-header {
  padding: 14px 18px;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.modal-title {
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
  margin: 0;
}

.modal-desc {
  font-size: 11.5px;
  color: #64748b;
  margin: 2px 0 0 0;
}

.modal-body {
  padding: 16px 18px;
}

.modal-footer {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

/* UTILITY HELPERS */
.avatar-circle {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background-color: #f1f5f9;
  color: #004eb2;
  font-weight: 600;
  font-size: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.row-two-col {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.empty-state {
  padding: 36px 16px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.text-xxs {
  font-size: 10px;
}

.text-muted-foreground {
  color: #64748b;
}

.text-foreground {
  color: #0f172a;
}

.text-destructive {
  color: #ef4444;
}

.bg-destructive-light {
  background-color: #fef2f2;
}

.text-warning {
  color: #f59e0b;
}

.bg-warning-light {
  background-color: #fffbeb;
}

.text-teal {
  color: #0d9488;
}

.space-y-3 > * + * {
  margin-top: 10px;
}

.space-y-4 > * + * {
  margin-top: 14px;
}

.space-y-5 > * + * {
  margin-top: 16px;
}

/* RESPONSIVE BREAKPOINTS */
@media (max-width: 959px) {
  .shadcn-sidebar {
    position: fixed;
    top: 54px;
    bottom: 0;
    left: 0;
    z-index: 50;
    transform: translateX(-100%);
    transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 4px 0 16px rgba(0, 0, 0, 0.1);
  }

  .shadcn-sidebar.is-open {
    transform: translateX(0);
  }

  .sidebar-backdrop {
    position: fixed;
    top: 54px;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(15, 23, 42, 0.4);
    z-index: 45;
  }

  .content-wrapper {
    padding: 16px;
  }

  .filter-row-single-line {
    flex-wrap: nowrap;
    overflow-x: auto;
    padding-bottom: 2px;
  }
}
</style>
