<template>
  <div class="bg-slate-50 min-h-screen">
    <!-- Hero Banner Section (100% GAEASYS Style with Animated Background Slider) -->
    <section 
      id="hero_section" 
      class="reveal-zoom relative text-white py-24 px-4 sm:px-6 lg:px-8 overflow-hidden shadow-2xl min-h-[600px] flex items-center justify-center select-none"
      @mouseenter="stopHeroTimer"
      @mouseleave="startHeroTimer"
    >
      <!-- Background Image Slides with Smooth Cross-Fade -->
      <div 
        v-for="(img, idx) in heroImages" 
        :key="img"
        class="absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out transform scale-105"
        :class="currentHeroIndex === idx ? 'opacity-100 z-0' : 'opacity-0 -z-10'"
        :style="{ backgroundImage: `url('${img}')` }"
      ></div>

      <!-- Dark Moody Overlay -->
      <div class="absolute inset-0 bg-slate-950/75 backdrop-brightness-90 z-1 pointer-events-none"></div>

      <!-- Hero Content Overlay -->
      <div class="max-w-5xl mx-auto relative z-10 text-center space-y-8">
        <!-- Main Title (LMS Content) -->
        <h1 class="text-3xl sm:text-5xl lg:text-6xl font-black text-white uppercase tracking-[0.12em] leading-tight font-sans">
          ST. PAUL INSTITUTE <br />
          ONLINE LEARNING MANAGEMENT SYSTEM
        </h1>

        <!-- Subheadline list with dots (LMS Courses & Majors) -->
        <div class="space-y-1.5 text-slate-200 text-xs sm:text-sm font-semibold tracking-wide font-sans max-w-3xl mx-auto">
          <p class="leading-relaxed">
            Information Technology • Web Engineering • Software Architecture • Database Systems
          </p>
          <p class="leading-relaxed">
            Agronomy • Social Work • Tourism Management • English Literature
          </p>
        </div>

        <!-- CTA Button & Search (LMS Action) -->
        <div class="pt-4 flex flex-col items-center gap-6">
          <button 
            @click="$router.push('/courses')"
            class="px-8 py-3 bg-[#2d82c4] hover:bg-[#236da9] text-white text-xs sm:text-sm font-extrabold uppercase tracking-widest border border-blue-400/30 rounded-sm shadow-2xl transition-all duration-200 cursor-pointer transform hover:scale-105"
          >
            EXPLORE COURSES
          </button>

          <!-- Course Search Integration -->
          <div class="w-full max-w-lg pt-2">
            <form @submit.prevent="handleSearch" class="flex items-center gap-2 bg-white/10 backdrop-blur-md p-1.5 rounded-xl border border-white/20 shadow-xl">
              <div class="relative flex-grow">
                <SearchIcon class="w-4 h-4 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2" />
                <input 
                  type="text" 
                  v-model="searchQuery"
                  placeholder="ស្វែងរកវគ្គសិក្សា ឬជំនាញ..." 
                  class="w-full pl-9 pr-4 py-2 bg-transparent text-white placeholder-slate-300 text-xs sm:text-sm focus:outline-none font-sans"
                />
              </div>
              <button type="submit" class="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-all shadow-md cursor-pointer">
                ស្វែងរក
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>

    <!-- Feature Highlight Section (100% Matched to Screenshot Design) -->
    <section id="aboutUs" class="reveal-on-scroll bg-[#f8f9fa] border-b border-slate-200 py-20 px-4 sm:px-6 lg:px-8 text-center font-sans">
      <div class="max-w-4xl mx-auto space-y-8">
        
        <!-- Large Centered Tracked Out Headline -->
        <h2 class="text-2xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-[0.16em] leading-[1.35] text-slate-500">
          WE <span class="text-[#2d82c4] font-extrabold">PROVIDE EDUCATION</span> FOR <br />
          ESTABLISHED INSTITUTIONS, <br />
          PROMISING TECH TALENTS <br />
          <span class="text-[#2d82c4] font-extrabold">&amp;</span> <br />
          <span class="text-[#2d82c4] font-extrabold">PARTNER</span> WITH INDUSTRY LEADERS <br />
          BIG AND SMALL.
        </h2>

        <!-- Divider Line -->
        <div class="w-20 h-[2px] bg-[#2d82c4] mx-auto my-8"></div>

        <!-- Subtext Paragraph with Links -->
        <div class="space-y-1.5 text-xs sm:text-sm text-slate-500 max-w-2xl mx-auto leading-relaxed">
          <p>
            We are <span class="text-[#2d82c4] font-bold">1,200+ amazing students &amp; educators</span> creating the future of technology.
          </p>
          <p>
            <router-link to="/courses" class="text-slate-600 hover:text-[#2d82c4] underline">Go explore</router-link> 
            our academic majors &amp; professional courses 
            <router-link to="/courses" class="text-[#2d82c4] font-bold hover:underline">about our expertise</router-link>.
          </p>
        </div>

        <!-- Bottom Contact / Want to know more CTA -->
        <div class="pt-6 space-y-4">
          <p class="text-xs sm:text-sm font-bold text-slate-700 tracking-wider">
            Want to know more...
          </p>
          <button 
            @click="scrollToAbout"
            class="px-8 py-2.5 bg-white text-[#2d82c4] border-2 border-[#2d82c4] hover:bg-[#2d82c4] hover:text-white font-extrabold text-xs tracking-widest uppercase transition-all duration-200 rounded-sm cursor-pointer shadow-sm"
          >
            CONTACT US
          </button>
        </div>
      </div>
    </section>

    <!-- Section Header: Our Majors (100% Matched to SPI Screenshot Design) -->
    <div id="service" class="pt-16 pb-8 bg-white text-center font-serif">
      <h2 class="text-3xl sm:text-4xl font-bold text-[#222222] font-serif tracking-tight">
        Our Majors
      </h2>
      <div class="w-32 h-[1px] bg-slate-200 mx-auto mt-3 relative">
        <div class="w-12 h-[3px] bg-[#f5b800] absolute left-1/2 -translate-x-1/2 -top-[1px]"></div>
      </div>
    </div>

    <!-- 5-Card Contiguous Edge-to-Edge Banner Grid (100% Matched to SPI Screenshot Design) -->
    <section class="reveal-on-scroll w-full bg-slate-900 overflow-hidden font-sans border-b border-slate-200">
      <div class="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-0">
        
        <!-- Card 1: Faculty of Information Technology -->
        <div 
          @click="selectCategory('Computer Science')"
          class="relative h-[320px] sm:h-[360px] lg:h-[380px] overflow-hidden group cursor-pointer flex flex-col justify-between p-6 sm:p-8 text-white select-none"
        >
          <div 
            class="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
            style="background-image: url('/images/IT-L-scaled.jpg');"
          ></div>
          <div class="absolute inset-0 bg-gradient-to-r from-[#030e46]/95 via-[#030e46]/80 to-[#030e46]/60 transition-opacity group-hover:opacity-90"></div>

          <div class="relative z-10 my-auto pl-12 sm:pl-16 text-left">
            <h3 class="text-base sm:text-lg font-extrabold text-white leading-snug drop-shadow-md font-sans">
              Faculty of Information<br />Technology
            </h3>
          </div>

          <div class="relative z-10 text-right mt-auto">
            <span class="inline-block px-4 py-1.5 text-xs font-bold text-white border border-white/90 bg-black/20 backdrop-blur-xs hover:bg-white hover:text-blue-950 transition-all duration-200 shadow-sm">
              Read More
            </span>
          </div>
        </div>

        <!-- Card 2: Department of English Literature -->
        <div 
          @click="selectCategory('Web Development')"
          class="relative h-[320px] sm:h-[360px] lg:h-[380px] overflow-hidden group cursor-pointer flex flex-col justify-between p-6 sm:p-8 text-white select-none"
        >
          <div 
            class="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
            style="background-image: url('/images/IMG_6411-1-scaled.jpg');"
          ></div>
          <div class="absolute inset-0 bg-gradient-to-r from-[#1d1246]/90 via-[#261757]/80 to-[#3b2382]/60 transition-opacity group-hover:opacity-90"></div>

          <div class="relative z-10 my-auto pl-10 text-left">
            <h3 class="text-base sm:text-lg font-extrabold text-white leading-snug drop-shadow-md font-sans">
              Department of English<br />Literature
            </h3>
          </div>

          <div class="relative z-10 text-right mt-auto">
            <span class="inline-block px-4 py-1.5 text-xs font-bold text-white border border-white/90 bg-black/20 backdrop-blur-xs hover:bg-white hover:text-indigo-950 transition-all duration-200 shadow-sm">
              Read More
            </span>
          </div>
        </div>

        <!-- Card 3: Department of Agronomy -->
        <div 
          @click="selectCategory('Database Systems')"
          class="relative h-[320px] sm:h-[360px] lg:h-[380px] overflow-hidden group cursor-pointer flex flex-col justify-between p-6 sm:p-8 text-white select-none"
        >
          <div 
            class="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
            style="background-image: url('/images/AG-scaled.jpg');"
          ></div>
          <div class="absolute inset-0 bg-gradient-to-r from-[#00b96b]/90 via-[#00c978]/75 to-[#00db84]/50 transition-opacity group-hover:opacity-90"></div>

          <div class="relative z-10 my-auto text-left">
            <h3 class="text-base sm:text-lg font-extrabold text-white leading-snug drop-shadow-md font-sans">
              Department of<br />Agronomy
            </h3>
          </div>

          <div class="relative z-10 text-right mt-auto">
            <span class="inline-block px-4 py-1.5 text-xs font-bold text-white border border-white/90 bg-black/20 backdrop-blur-xs hover:bg-white hover:text-emerald-950 transition-all duration-200 shadow-sm">
              Read More
            </span>
          </div>
        </div>

        <!-- Card 4: Department of Social Work -->
        <div 
          @click="selectCategory('Cyber Security')"
          class="relative h-[320px] sm:h-[360px] lg:h-[380px] overflow-hidden group cursor-pointer flex flex-col justify-between p-6 sm:p-8 text-white select-none"
        >
          <div 
            class="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
            style="background-image: url('/images/IMG_3229-scaled.jpg');"
          ></div>
          <div class="absolute inset-0 bg-gradient-to-r from-[#441a54]/90 via-[#591b72]/80 to-[#6a1b89]/65 transition-opacity group-hover:opacity-90"></div>

          <div class="relative z-10 my-auto pl-8 text-left">
            <h3 class="text-base sm:text-lg font-extrabold text-white leading-snug drop-shadow-md font-sans">
              Department of Social<br />Work
            </h3>
          </div>

          <div class="relative z-10 text-right mt-auto">
            <span class="inline-block px-4 py-1.5 text-xs font-bold text-white border border-white/90 bg-black/20 backdrop-blur-xs hover:bg-white hover:text-purple-950 transition-all duration-200 shadow-sm">
              Read More
            </span>
          </div>
        </div>

        <!-- Card 5: Department of Tourism Management -->
        <div 
          @click="selectCategory('Tourism Management')"
          class="relative h-[320px] sm:h-[360px] lg:h-[380px] overflow-hidden group cursor-pointer flex flex-col justify-between p-6 sm:p-8 text-white select-none"
        >
          <div 
            class="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
            style="background-image: url('/images/Commencement-2022-1.jpg');"
          ></div>
          <div class="absolute inset-0 bg-gradient-to-r from-[#3e4cb4]/85 via-[#4a58c7]/75 to-transparent transition-opacity group-hover:opacity-90"></div>

          <div class="relative z-10 my-auto text-left">
            <h3 class="text-base sm:text-lg font-extrabold text-white leading-snug drop-shadow-md font-sans">
              Department of Tourism<br />Management
            </h3>
          </div>

          <div class="relative z-10 text-right mt-auto">
            <span class="inline-block px-4 py-1.5 text-xs font-bold text-white border border-white/90 bg-black/20 backdrop-blur-xs hover:bg-white hover:text-blue-950 transition-all duration-200 shadow-sm">
              Read More
            </span>
          </div>
        </div>

      </div>
    </section>

    <!-- Popular Courses Grid Section (FEATURED CURRICULUM) -->
    <section class="reveal-on-scroll py-20 bg-[#f8f9fa] border-b border-slate-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans">
        <div class="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-12 border-b border-slate-200 pb-5">
          <div class="space-y-1">
            <p class="text-xs font-bold text-[#0568a0] uppercase tracking-[0.2em]">FEATURED CURRICULUM</p>
            <h2 class="text-2xl sm:text-4xl font-black text-slate-900 uppercase tracking-[0.14em]">
              POPULAR &amp; RECENT COURSES
            </h2>
          </div>
          <router-link to="/courses" class="mt-4 sm:mt-0 text-xs font-extrabold uppercase tracking-widest text-[#0568a0] hover:text-[#045280] flex items-center gap-1 bg-white px-4 py-2 rounded-sm border border-blue-200 shadow-xs hover:border-[#0568a0]">
            <span>VIEW ALL COURSES</span>
            <ArrowRightIcon class="w-4 h-4" />
          </router-link>
        </div>

 <div v-if="courseStore.isLoading" class="flex gap-5 overflow-hidden pt-2">
          <div v-for="i in 3" :key="i" class="card w-[300px] shrink-0 overflow-hidden"><div class="skeleton h-44 rounded-none"></div><div class="space-y-3 p-5"><div class="skeleton h-5 w-3/4"></div><div class="skeleton h-3 w-full"></div></div></div>
        </div>
        <p v-else-if="courseStore.error" role="alert" class="card p-5 text-rose-700">{{ courseStore.error }} <button @click="courseStore.fetchCourses" class="ml-2 font-semibold underline">Try again</button></p>

        <CourseGrid 
          v-else 
          :courses="displayCourses" 
          @select="id => $router.push(`/courses/${id}`)"
        />
      </div>
    </section>

    <!-- Platform Values Section (WHY CHOOSE SPI LMS - Rich Visual Cards with Images) -->
    <section class="reveal-on-scroll py-20 bg-slate-50/50 border-b border-slate-200 font-sans">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div class="max-w-2xl mx-auto mb-14 space-y-2">
          <p class="text-xs font-bold text-[#0568a0] uppercase tracking-[0.2em]">WHY CHOOSE SPI LMS</p>
          <h2 class="text-2xl sm:text-4xl font-black text-slate-900 uppercase tracking-[0.14em]">
            EXCELLENCE IN DIGITAL LEARNING
          </h2>
          <div class="w-16 h-[2px] bg-[#0568a0] mx-auto mt-3"></div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
          
          <!-- Card 1: Standardized Curricula -->
          <div class="bg-white rounded-2xl border border-slate-200 shadow-md hover:shadow-xl hover:border-[#0568a0] transition-all overflow-hidden group flex flex-col justify-between transform hover:-translate-y-1">
            <!-- Top Image Banner with Floating Icon Badge -->
            <div class="relative h-44 overflow-hidden">
              <img 
                src="/images/IT-L-scaled.jpg" 
                alt="Standardized Curricula" 
                class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/30 to-transparent"></div>
              <div class="absolute bottom-3 left-4 w-11 h-11 rounded-xl bg-[#0568a0] text-white flex items-center justify-center shadow-lg border border-white/20">
                <BookOpenIcon class="w-5 h-5" />
              </div>
            </div>
            <!-- Body Content -->
            <div class="p-6 space-y-2 flex-1 flex flex-col justify-between">
              <div>
                <h3 class="text-base font-extrabold uppercase tracking-wide text-slate-900 group-hover:text-[#0568a0] transition-colors">
                  Standardized Curricula
                </h3>
                <p class="text-xs text-slate-600 leading-relaxed font-sans pt-2">
                  Structured lesson modules designed to meet international technology benchmarks and job market demands.
                </p>
              </div>
            </div>
          </div>

          <!-- Card 2: Expert Professors -->
          <div class="bg-white rounded-2xl border border-slate-200 shadow-md hover:shadow-xl hover:border-[#0568a0] transition-all overflow-hidden group flex flex-col justify-between transform hover:-translate-y-1">
            <!-- Top Image Banner -->
            <div class="relative h-44 overflow-hidden">
              <img 
                src="/images/IMG_6411-1-scaled.jpg" 
                alt="Expert Professors" 
                class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/30 to-transparent"></div>
              <div class="absolute bottom-3 left-4 w-11 h-11 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-lg border border-white/20">
                <UserCheckIcon class="w-5 h-5" />
              </div>
            </div>
            <!-- Body Content -->
            <div class="p-6 space-y-2 flex-1 flex flex-col justify-between">
              <div>
                <h3 class="text-base font-extrabold uppercase tracking-wide text-slate-900 group-hover:text-indigo-600 transition-colors">
                  Expert Professors
                </h3>
                <p class="text-xs text-slate-600 leading-relaxed font-sans pt-2">
                  Direct mentorship and guidance from experienced university professors and technology industry specialists.
                </p>
              </div>
            </div>
          </div>

          <!-- Card 3: Verified Certificates -->
          <div class="bg-white rounded-2xl border border-slate-200 shadow-md hover:shadow-xl hover:border-[#0568a0] transition-all overflow-hidden group flex flex-col justify-between transform hover:-translate-y-1">
            <!-- Top Image Banner -->
            <div class="relative h-44 overflow-hidden">
              <img 
                src="/images/Commencement-2022-1.jpg" 
                alt="Verified Certificates" 
                class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/30 to-transparent"></div>
              <div class="absolute bottom-3 left-4 w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-lg border border-white/20">
                <AwardIcon class="w-5 h-5" />
              </div>
            </div>
            <!-- Body Content -->
            <div class="p-6 space-y-2 flex-1 flex flex-col justify-between">
              <div>
                <h3 class="text-base font-extrabold uppercase tracking-wide text-slate-900 group-hover:text-emerald-600 transition-colors">
                  Verified Certificates
                </h3>
                <p class="text-xs text-slate-600 leading-relaxed font-sans pt-2">
                  Earn official institutional completion certificates upon successfully finishing course requirements.
                </p>
              </div>
            </div>
          </div>

          <!-- Card 4: Progress Tracking -->
          <div class="bg-white rounded-2xl border border-slate-200 shadow-md hover:shadow-xl hover:border-[#0568a0] transition-all overflow-hidden group flex flex-col justify-between transform hover:-translate-y-1">
            <!-- Top Image Banner -->
            <div class="relative h-44 overflow-hidden">
              <img 
                src="/images/img1-scaled.jpg" 
                alt="Progress Tracking" 
                class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/30 to-transparent"></div>
              <div class="absolute bottom-3 left-4 w-11 h-11 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-lg border border-white/20">
                <TrendingUpIcon class="w-5 h-5" />
              </div>
            </div>
            <!-- Body Content -->
            <div class="p-6 space-y-2 flex-1 flex flex-col justify-between">
              <div>
                <h3 class="text-base font-extrabold uppercase tracking-wide text-slate-900 group-hover:text-sky-600 transition-colors">
                  Progress Tracking
                </h3>
                <p class="text-xs text-slate-600 leading-relaxed font-sans pt-2">
                  Automated analytics tracking attendance, quiz scores, assignment submissions, and individual learning progress.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- Ocean Blue Banner Section (100% Matched to Screenshot Design) -->
    <section class="reveal-zoom bg-[#0568a0] py-14 px-4 sm:px-6 lg:px-8 text-center text-white font-sans shadow-inner">
      <div class="max-w-5xl mx-auto space-y-2">
        <h2 class="text-lg sm:text-2xl lg:text-3xl font-black uppercase tracking-[0.18em] leading-snug">
          PROVIDING HIGH QUALITY DIGITAL EDUCATION
        </h2>
        <p class="text-lg sm:text-2xl lg:text-3xl font-bold uppercase tracking-[0.18em] text-sky-200 leading-snug">
          FOR GLOBAL STUDENTS &amp; PROFESSIONALS
        </p>
        <p class="text-lg sm:text-2xl lg:text-3xl font-black uppercase tracking-[0.18em] text-white leading-snug">
          EVERY DAY FOR MORE THAN <span class="font-black text-white underline decoration-sky-300">15 YEARS</span>
        </p>
      </div>
    </section>

    <!-- Control & Adaptation Banner Section (100% Matched to Screenshot Design) -->
    <section class="reveal-on-scroll bg-[#f8f9fa] border-b border-slate-200 py-20 px-4 sm:px-6 lg:px-8 text-center font-sans">
      <div class="max-w-4xl mx-auto space-y-6">
        
        <div class="text-xl sm:text-3xl lg:text-4xl font-bold uppercase tracking-[0.14em] leading-[1.4] space-y-2">
          <div class="text-[#0568a0]">TAKE COMPLETE CONTROL OF YOUR LEARNING</div>
          <div class="text-slate-500 font-semibold">KNOWLEDGE + SKILLS DEVELOPMENT</div>
          <div class="text-[#0568a0]">WE ADAPT TO YOUR CAREER GOALS</div>
        </div>

        <!-- Divider Line -->
        <div class="w-20 h-[2px] bg-[#0568a0] mx-auto my-8"></div>

        <!-- Subtext -->
        <p class="text-xs sm:text-sm text-slate-500 max-w-2xl mx-auto leading-relaxed">
          We enable you to fully leverage the power of technology, practical programming, and digital skills by integrating them with your career goals.
        </p>

        <!-- CTA Button -->
        <div class="pt-4">
          <button 
            @click="$router.push('/courses')"
            class="px-8 py-3 bg-[#0568a0] hover:bg-[#045280] text-white text-xs sm:text-sm font-extrabold uppercase tracking-widest rounded-sm shadow-xl transition-all duration-200 cursor-pointer transform hover:scale-105"
          >
            TAKE FULL ADVANTAGE NOW
          </button>
        </div>
      </div>
    </section>

    <!-- Dual Blue Feature Cards (100% Matched to Screenshot Design) -->
    <section class="grid grid-cols-1 md:grid-cols-2 font-sans text-white text-center overflow-hidden">
      <!-- Left Card (Royal Blue) -->
      <div class="reveal-left bg-[#2b7bcf] p-10 sm:p-16 flex flex-col items-center justify-center space-y-4">
        <div class="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-sm mb-2">
          <CodeIcon class="w-8 h-8 text-white" />
        </div>
        <h3 class="text-xl sm:text-2xl font-extrabold text-white">
          Faculty of Information Technology
        </h3>
        <p class="text-xs sm:text-sm font-semibold text-white/90">
          Are you ready to build advanced software &amp; cloud solutions?
        </p>
        <p class="text-xs text-white/80 max-w-md leading-relaxed font-light">
          We empower students with hands-on full-stack development, database architecture, cybersecurity, and modern cloud deployment skills.
        </p>
      </div>

      <!-- Right Card (Sky Blue) -->
      <div class="reveal-right bg-[#4c9beb] p-10 sm:p-16 flex flex-col items-center justify-center space-y-4">
        <div class="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-sm mb-2">
          <GraduationCapIcon class="w-8 h-8 text-white" />
        </div>
        <h3 class="text-xl sm:text-2xl font-extrabold text-white">
          Department of Digital &amp; Applied Sciences
        </h3>
        <p class="text-xs sm:text-sm font-semibold text-white/90">
          How can we help you achieve your career aspirations?
        </p>
        <p class="text-xs text-white/80 max-w-md leading-relaxed font-light">
          We provide comprehensive academic curricula in Agronomy, Social Work, Tourism Management, and Business English.
        </p>
      </div>
    </section>

    <!-- Metrics Banner Section (100% Matched to Screenshot Design) -->
    <section class="reveal-zoom bg-[#f8f9fa] border-b border-slate-200 py-16 px-4 sm:px-6 lg:px-8 text-center font-sans">
      <div class="max-w-4xl mx-auto">
        <h2 class="text-xl sm:text-3xl lg:text-4xl font-bold uppercase tracking-[0.18em] text-slate-500">
          <span class="text-[#2b7bcf] font-black">+50 COURSES &amp; 1,200+ GRADUATES</span> PRODUCED SINCE 2009
        </h2>
      </div>
    </section>

    <!-- Mobile App / Device Learning Banner Section (100% Matched to Screenshot Design) -->
    <section class="reveal-on-scroll relative bg-cover bg-center text-white py-24 px-4 sm:px-6 lg:px-8 text-center font-sans overflow-hidden" style="background-image: url('/images/SPI-Campus-no-logo-Crop.png');">
      <!-- Dark Translucent Overlay -->
      <div class="absolute inset-0 bg-slate-900/65 backdrop-contrast-125"></div>

      <!-- Top Triangle Pointer Notch (from previous section) -->
      <div class="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[18px] border-l-transparent border-r-[18px] border-r-transparent border-t-[18px] border-t-[#f8f9fa] z-20"></div>

      <!-- Content -->
      <div class="max-w-4xl mx-auto relative z-10 space-y-3">
        <p class="text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-slate-200">
          WE KNOW MOBILE DEVELOPMENT &amp; ONLINE LEARNING
        </p>
        <h2 class="text-2xl sm:text-4xl lg:text-5xl font-black uppercase tracking-[0.14em] text-white leading-tight">
          BRING YOUR DIGITAL LEARNING TO LIFE
        </h2>
      </div>
      <!-- Bottom Triangle Pointer Notch (pointing to next section) -->
      <div class="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-t-[20px] border-t-[#2b7bcf] z-20"></div>
    </section>

    <!-- LMS Digital Learning Platform & Portal Showcase Section (100% SPI LMS Content) -->
    <section class="py-20 bg-white border-b border-slate-200 font-sans overflow-hidden">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        <!-- Top Feature Row (Text Stack Left, Visual Graphic Right) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <!-- Left Text Blocks -->
          <div class="reveal-left lg:col-span-7 space-y-10 text-left">
            
            <!-- Block 1 -->
            <div class="space-y-2">
              <h3 class="text-2xl sm:text-3xl font-bold text-[#0568a0] tracking-tight">
                Multi-Platform LMS Experience
              </h3>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans max-w-xl">
                Our online learning management system is fully responsive and optimized for desktop browsers, tablets, and mobile devices so students can study seamlessly anywhere, anytime.
              </p>
            </div>

            <!-- Block 2 -->
            <div class="space-y-2">
              <h3 class="text-2xl sm:text-3xl font-bold text-[#0568a0] tracking-tight">
                Interactive Curriculum &amp; Digital Assessment
              </h3>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans max-w-xl">
                Structured lesson modules, automated online quiz scoring, assignment submissions, real-time gradebooks, and verified institutional certificates designed for modern tech education.
              </p>
            </div>

          </div>

          <!-- Right Phone/Tablet Graphic Visual -->
          <div class="reveal-right lg:col-span-5 flex justify-center">
            <div class="relative w-full max-w-md transform hover:rotate-1 transition-transform duration-300">
              <img 
                src="/images/SPI-Campus-no-logo-Crop.png" 
                alt="SPI Online Learning Portal" 
                class="rounded-3xl shadow-2xl border-4 border-white object-cover aspect-[4/3] w-full"
              />
              <div class="absolute -top-4 -right-4 bg-[#0568a0] text-white p-3 rounded-2xl shadow-xl font-bold text-xs border border-white/20">
                <span>SPI LMS Web &amp; Mobile</span>
              </div>
            </div>
          </div>

        </div>

        <!-- Bottom LMS Learning Systems Grid (2 Columns) -->
        <div class="reveal-on-scroll grid grid-cols-1 md:grid-cols-2 gap-10 pt-6 border-t border-slate-100">
          
          <!-- System 1: Student Portal -->
          <div class="flex items-start gap-5 text-left">
            <div class="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-blue-500 via-indigo-600 to-blue-800 flex items-center justify-center text-white font-extrabold text-2xl shadow-lg flex-shrink-0 p-3 border-2 border-white">
              <span class="font-sans tracking-tight text-center leading-none text-xl sm:text-2xl drop-shadow-md">ច្រកសិក្សា</span>
            </div>
            <div class="space-y-1.5 flex-1">
              <h4 class="text-xl sm:text-2xl font-bold text-[#0568a0] tracking-tight">
                Student Portal &amp; Course Dashboard
              </h4>
              <p class="text-xs text-slate-600 leading-relaxed">
                Access all your enrolled courses, stream HD video lessons, download lecture slides, track completed topics, and communicate directly with professors through our dedicated portal.
              </p>
              <router-link to="/courses" class="inline-block text-xs font-bold text-[#0568a0] hover:underline pt-1">
                ...More
              </router-link>
            </div>
          </div>

          <!-- System 2: Online Exam & Certificates -->
          <div class="flex items-start gap-5 text-left">
            <div class="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700 flex items-center justify-center text-white font-extrabold text-2xl shadow-lg flex-shrink-0 p-3 border-2 border-white">
              <span class="font-sans tracking-tight text-center leading-none text-xl sm:text-2xl drop-shadow-md">ប្រឡង</span>
            </div>
            <div class="space-y-1.5 flex-1">
              <h4 class="text-xl sm:text-2xl font-bold text-[#0568a0] tracking-tight">
                Online Exams &amp; Digital Credentials
              </h4>
              <p class="text-xs text-slate-600 leading-relaxed">
                Complete online quizzes and module exams, view immediate score evaluations, monitor academic progress, and earn verified institutional certificates upon completion.
              </p>
              <router-link to="/courses" class="inline-block text-xs font-bold text-[#0568a0] hover:underline pt-1">
                ...More
              </router-link>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- Official Educational & Industry Partner Logos Grid (100% SPI Partners) -->
    <section class="reveal-zoom py-16 bg-white border-b border-slate-200 font-sans">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-8">
          <p class="text-xs font-bold text-[#0568a0] uppercase tracking-[0.2em]">INSTITUTIONAL PARTNERS</p>
          <h2 class="text-2xl sm:text-3xl font-black text-slate-800 uppercase tracking-wider">
            INTERNATIONAL ACADEMIC &amp; TECHNOLOGY PARTNERS
          </h2>
          <div class="w-16 h-[2px] bg-[#0568a0] mx-auto mt-2"></div>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-8 items-center justify-items-center">
          
          <!-- Partner 1: UAJY -->
          <div class="p-6 bg-slate-50/60 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col items-center justify-center group cursor-pointer hover:shadow-md hover:border-blue-300 hover:bg-white transition-all w-full h-36">
            <img 
              src="/images/UAJY.png" 
              alt="Universitas Atma Jaya Yogyakarta" 
              class="max-h-24 max-w-full w-auto object-contain transition-transform group-hover:scale-105"
            />
          </div>

          <!-- Partner 2: CISCO -->
          <div class="p-6 bg-slate-50/60 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col items-center justify-center group cursor-pointer hover:shadow-md hover:border-blue-300 hover:bg-white transition-all w-full h-36">
            <img 
              src="/images/CISCO.png" 
              alt="Cisco Networking Academy" 
              class="max-h-24 max-w-full w-auto object-contain transition-transform group-hover:scale-105"
            />
          </div>

          <!-- Partner 3: AU (Assumption University) -->
          <div class="p-6 bg-slate-50/60 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col items-center justify-center group cursor-pointer hover:shadow-md hover:border-blue-300 hover:bg-white transition-all w-full h-36">
            <img 
              src="/images/AU.png" 
              alt="Assumption University" 
              class="max-h-24 max-w-full w-auto object-contain transition-transform group-hover:scale-105"
            />
          </div>

          <!-- Partner 4: StTeresa -->
          <div class="p-6 bg-slate-50/60 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col items-center justify-center group cursor-pointer hover:shadow-md hover:border-blue-300 hover:bg-white transition-all w-full h-36">
            <img 
              src="/images/StTeresa.png" 
              alt="St. Teresa's College" 
              class="max-h-24 max-w-full w-auto object-contain transition-transform group-hover:scale-105"
            />
          </div>

        </div>
      </div>
    </section>

    <!-- Deep Blue "Tell Us About Your Project" Contact Banner (100% Matched to Screenshot Design) -->
    <section class="reveal-zoom bg-[#004f7c] py-20 px-4 sm:px-6 lg:px-8 text-center text-white font-sans">
      <div class="max-w-4xl mx-auto space-y-6">
        
        <h2 class="text-2xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-[0.16em] leading-tight text-white">
          TELL US ABOUT YOUR PROJECT
        </h2>

        <p class="text-xs sm:text-sm text-slate-100 max-w-2xl mx-auto leading-relaxed font-light">
          We take pride in our interdisciplinary approach in crafting beautiful, functional and engaging work that delights and delivers results.
        </p>

        <div class="pt-4">
          <button 
            @click="scrollToAbout"
            class="px-8 py-3 bg-white hover:bg-slate-100 text-[#0568a0] font-extrabold text-xs tracking-widest uppercase rounded-sm shadow-xl transition-all duration-200 cursor-pointer transform hover:scale-105"
          >
            SEE WHO WE MADE HAPPY
          </button>
        </div>
      </div>
    </section>

    <!-- Lotus Flower French-Cambodian Institution Banner (100% Matched to Screenshot Design) -->
    <div class="w-full h-3 bg-[#004f7c]"></div>
    <section class="reveal-on-scroll relative bg-cover bg-center text-white py-24 px-4 sm:px-6 lg:px-8 text-center font-sans overflow-hidden min-h-[420px] flex items-center justify-center" style="background-image: url('/images/photo-1509198397868-475647b2a1e5.jpg');">
      <!-- Dark Overlay -->
      <div class="absolute inset-0 bg-slate-950/65 backdrop-contrast-125"></div>

      <!-- Content -->
      <div class="max-w-4xl mx-auto relative z-10 space-y-4">
        <p class="text-[11px] sm:text-xs font-bold uppercase tracking-[0.25em] text-slate-300">
          FRENCH CAMBODIAN EDUCATIONAL INSTITUTION
        </p>
        <h2 class="text-xl sm:text-3xl lg:text-4xl font-semibold text-white tracking-wide leading-relaxed font-sans">
          We know the best practices of growing <br />
          the very specific kinds of talents we work with
        </h2>
      </div>
    </section>

    <!-- Trusted Partners & Logos Grid Section (100% Matched to Screenshot Design) -->
    <section id="clients" class="reveal-zoom py-20 bg-white border-b border-slate-200 font-sans text-center">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        <!-- Header -->
        <div class="space-y-3">
          <h2 class="text-3xl sm:text-4xl font-normal text-slate-800 tracking-tight">
            We've earned their trust
          </h2>
          <div class="w-16 h-[2px] bg-[#0568a0] mx-auto my-4"></div>
          <p class="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
            We build relationships and work with smart people around the world
          </p>
        </div>

        <!-- Featured Centered Emblem (Top Logo) -->
        <div class="flex justify-center pt-2 pb-6">
          <div class="inline-flex flex-col items-center justify-center border-2 border-slate-300 rounded-2xl px-6 py-2.5 bg-slate-50/50 shadow-xs">
            <span class="text-xs text-slate-400 font-mono tracking-widest leading-none">— ebay —</span>
            <span class="text-lg sm:text-xl font-black text-slate-800 tracking-tighter leading-tight font-sans">classifieds</span>
            <span class="text-[10px] text-slate-500 font-semibold tracking-widest border border-slate-300 rounded-full px-3 py-0.5 mt-0.5">group</span>
          </div>
        </div>

        <!-- Logos Grid (Row 1 & Row 2) -->
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 items-center justify-items-center opacity-80 hover:opacity-100 transition-opacity">
          
          <!-- Logo 1: Allianz -->
          <div class="p-3 grayscale hover:grayscale-0 transition-all cursor-pointer">
            <div class="flex items-center gap-2 font-black text-slate-800 text-xl tracking-tighter">
              <span>Allianz</span>
              <div class="w-5 h-5 rounded-full border-2 border-slate-800 flex items-center justify-center text-[10px]">|||</div>
            </div>
          </div>

          <!-- Logo 2: BNP Paribas -->
          <div class="p-3 grayscale hover:grayscale-0 transition-all cursor-pointer">
            <div class="flex items-center gap-2 font-bold text-slate-800 text-sm">
              <div class="w-6 h-6 bg-slate-800 text-white font-bold text-[10px] flex items-center justify-center rounded">BNP</div>
              <div class="flex flex-col text-left leading-none">
                <span class="font-extrabold text-xs">BNP PARIBAS</span>
                <span class="text-[8px] text-slate-500">SECURITIES SERVICES</span>
              </div>
            </div>
          </div>

          <!-- Logo 3: vitra -->
          <div class="p-3 grayscale hover:grayscale-0 transition-all cursor-pointer">
            <span class="text-2xl font-black text-slate-800 tracking-tighter font-sans">vitra.</span>
          </div>

          <!-- Logo 4: vita -->
          <div class="p-3 grayscale hover:grayscale-0 transition-all cursor-pointer">
            <div class="flex flex-col items-center leading-none">
              <div class="flex gap-0.5 mb-0.5">
                <span class="w-1.5 h-1.5 rounded-full bg-slate-800"></span>
                <span class="w-1.5 h-1.5 rounded-full bg-slate-800"></span>
              </div>
              <span class="text-xl font-bold text-slate-800 font-sans">vita</span>
            </div>
          </div>

          <!-- Logo 5: VTRUST -->
          <div class="p-3 grayscale hover:grayscale-0 transition-all cursor-pointer">
            <div class="flex items-center gap-1 font-black text-slate-800 text-lg tracking-wider">
              <span class="text-xl">V</span>
              <span>TRUST</span>
            </div>
          </div>

          <!-- Logo 6: SMART rms -->
          <div class="p-3 grayscale hover:grayscale-0 transition-all cursor-pointer">
            <div class="bg-slate-800 text-white p-2.5 rounded text-left border border-slate-700">
              <span class="font-black text-sm tracking-tight">SMART<span class="text-xs font-normal">rms</span></span>
              <p class="text-[7px] text-slate-300 tracking-widest uppercase">RELATIONSHIPS MAKE SUCCESS</p>
            </div>
          </div>

          <!-- Logo 7: Apsara Consulting -->
          <div class="p-3 grayscale hover:grayscale-0 transition-all cursor-pointer">
            <div class="border-b-2 border-slate-400 pb-1 text-left">
              <span class="text-xs font-extrabold text-slate-800">Apsara Consulting</span>
            </div>
          </div>

          <!-- Logo 8: Paris FASHIONSHOPS -->
          <div class="p-3 grayscale hover:grayscale-0 transition-all cursor-pointer">
            <div class="text-left font-sans leading-none">
              <span class="text-[9px] text-slate-500 font-serif">Paris</span>
              <p class="text-xs font-black text-slate-800 tracking-wider">FASHIONSHOPS</p>
            </div>
          </div>

          <!-- Logo 9: westbrook -->
          <div class="p-3 grayscale hover:grayscale-0 transition-all cursor-pointer">
            <div class="text-center leading-tight">
              <span class="text-base font-semibold text-slate-800 font-sans">westbrook</span>
              <p class="text-[8px] text-slate-400">Strategic Partner of Birlasoft</p>
            </div>
          </div>

          <!-- Logo 10: CumulusVision -->
          <div class="p-3 grayscale hover:grayscale-0 transition-all cursor-pointer">
            <div class="flex items-center gap-1 font-semibold text-slate-800 text-sm">
              <span class="text-lg">☁</span>
              <span class="font-bold">Cumulus</span>
              <span class="font-light">Vision</span>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- Ocean Blue "HOW CAN WE HELP?" Contact Banner (100% Matched to Screenshot Design) -->
    <section id="contact" class="reveal-on-scroll bg-[#006699] py-20 px-4 sm:px-6 lg:px-8 text-center text-white font-sans">
      <div class="max-w-4xl mx-auto space-y-6">
        
        <h2 class="text-2xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-[0.16em] leading-tight text-white">
          HOW CAN WE HELP?
        </h2>

        <!-- Contact Email -->
        <div>
          <a href="mailto:info@spi.edu.kh" class="text-xs sm:text-sm font-bold text-white tracking-wider hover:underline inline-block font-sans">
            info@spi.edu.kh
          </a>
        </div>

        <!-- Cambodia Flag Emblem & Address -->
        <div class="space-y-2 pt-2">
          <div class="flex justify-center">
            <div class="w-7 h-7 rounded-full bg-red-600 border-2 border-white flex items-center justify-center text-xs overflow-hidden shadow-md">
              <span class="text-base leading-none">🇰🇭</span>
            </div>
          </div>
          <div class="text-xs text-slate-100 leading-relaxed font-sans space-y-0.5">
            <p class="font-bold">St. Paul Institute Campus</p>
            <p>#54, National Road 2, Tram Kak</p>
            <p class="font-medium text-slate-200">Takeo Province - CAMBODIA</p>
          </div>
        </div>

      </div>
    </section>

    <!-- Blossom Branch Help Students Grow Banner (100% Matched to Screenshot Design) -->
    <section class="reveal-zoom relative bg-cover bg-center text-white py-24 px-4 sm:px-6 lg:px-8 text-center font-sans overflow-hidden min-h-[420px] flex items-center justify-center" style="background-image: url('/images/photo-1522383225653-ed111181a951.jpg');">
      <!-- Warm Vignette Overlay -->
      <div class="absolute inset-0 bg-stone-950/65 backdrop-contrast-125"></div>

      <!-- Content -->
      <div class="max-w-4xl mx-auto relative z-10 space-y-4">
        
        <!-- Multi-line tech bullet text -->
        <div class="space-y-1 text-[10px] sm:text-xs text-slate-300 tracking-[0.22em] uppercase font-bold max-w-3xl mx-auto font-sans">
          <p>COMPUTER SCIENCE • WEB ENGINEERING • SOFTWARE ARCHITECTURE • DATABASE SYSTEMS</p>
          <p>CYBER SECURITY • MOBILE DEVELOPMENT • DATA ANALYTICS • QA TESTING</p>
          <p class="text-sky-300 font-extrabold">DEGREES &amp; CERTIFICATIONS</p>
        </div>

        <!-- Main Headline (100% Matched to Screenshot) -->
        <h2 class="text-xl sm:text-3xl lg:text-4xl font-semibold text-white tracking-wide leading-relaxed font-sans pt-2">
          We've helped hundreds of students &amp; graduates grow <br />
          <span class="font-bold text-white">Why not you?</span>
        </h2>

      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCourseStore } from '@/stores/course'
import { 
  GraduationCapIcon, 
  SearchIcon, 
  ArrowRightIcon, 
  BookOpenIcon, 
  UserCheckIcon, 
  AwardIcon, 
  TrendingUpIcon,
  CodeIcon,
  GlobeIcon,
  DatabaseIcon,
  ShieldCheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from 'lucide-vue-next'
import CourseCard from '@/components/course/CourseCard.vue'
import CourseGrid from '@/components/course/CourseGrid.vue'

const router = useRouter()
const courseStore = useCourseStore()
const searchQuery = ref('')
let scrollObserver = null

// Hero Background Slider State
const heroImages = [
  '/images/SPI-Campus-no-logo-Crop.png',
  '/images/Commencement-2022-1.jpg',
  '/images/Slider-scaled.jpg',
  '/images/IMG_3229-scaled.jpg',
  '/images/img1-scaled.jpg',
  '/images/Commencement-Day-2025-51-scaled.jpg'
]

const currentHeroIndex = ref(0)
let heroTimer = null

const nextHeroSlide = () => {
  currentHeroIndex.value = (currentHeroIndex.value + 1) % heroImages.length
}

const prevHeroSlide = () => {
  currentHeroIndex.value = (currentHeroIndex.value - 1 + heroImages.length) % heroImages.length
}

const setHeroSlide = (idx) => {
  currentHeroIndex.value = idx
}

const startHeroTimer = () => {
  stopHeroTimer()
  heroTimer = setInterval(nextHeroSlide, 5000)
}

const stopHeroTimer = () => {
  if (heroTimer) {
    clearInterval(heroTimer)
    heroTimer = null
  }
}

const categoryList = [
  { 
    name: 'Faculty of Information Technology', 
    shortName: 'Computer Science',
    count: 18, 
    image: '/images/IT-L-scaled.jpg',
    overlay: 'bg-[#031542]/85 group-hover:bg-[#031542]/75'
  },
  { 
    name: 'Department of English Literature', 
    shortName: 'Web Development',
    count: 12, 
    image: '/images/IMG_6411-1-scaled.jpg',
    overlay: 'bg-[#1e144a]/85 group-hover:bg-[#1e144a]/75'
  },
  { 
    name: 'Department of Agronomy', 
    shortName: 'Database Systems',
    count: 8, 
    image: '/images/AG-scaled.jpg',
    overlay: 'bg-[#043324]/85 group-hover:bg-[#043324]/75'
  },
  { 
    name: 'Department of Social Work', 
    shortName: 'Cyber Security',
    count: 6, 
    image: '/images/IMG_3229-scaled.jpg',
    overlay: 'bg-[#3b0942]/85 group-hover:bg-[#3b0942]/75'
  },
  { 
    name: 'Department of Tourism Management', 
    shortName: 'Tourism Management',
    count: 10, 
    image: '/images/Commencement-2022-1.jpg',
    overlay: 'bg-[#09324a]/85 group-hover:bg-[#09324a]/75'
  }
]

onMounted(() => {
  startHeroTimer()

  // Start the scroll animations first: sections are hidden until observed, so they
  // must not wait for the course list (or stay blank if the API is down).
  scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle('reveal-active', entry.isIntersecting)
    })
  }, { root: null, rootMargin: '0px 0px -20px 0px', threshold: 0.08 })
  document.querySelectorAll('.reveal-on-scroll, .reveal-zoom, .reveal-left, .reveal-right').forEach((el) => scrollObserver.observe(el))

  if (!courseStore.courses.length) courseStore.fetchCourses()
})

const scrollToAbout = () => document.getElementById('aboutUs')?.scrollIntoView({ behavior: 'smooth' })

onUnmounted(() => {
  stopHeroTimer()
  if (scrollObserver) {
    scrollObserver.disconnect()
  }
})

const displayCourses = computed(() => {
  return courseStore.courses.slice(0, 6)
})

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    router.push({ path: '/courses', query: { q: searchQuery.value } })
  }
}

const selectCategory = (categoryName) => {
  router.push({ path: '/courses', query: { category: categoryName } })
}
</script>
