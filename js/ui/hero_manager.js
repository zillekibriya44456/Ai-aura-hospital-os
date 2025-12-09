/**
 * hero_manager.js
 * 
 * Handles contextual imagery for different views AND
 * the robust "Specialist Carousel" on the Dashboard.
 */

import { SPECIALTIES } from '../data/specialties.js';

const VIEW_CONFIG = {
    'triage-view': {
        img: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1600&q=80',
        title: 'Smart AI Triage',
        subtitle: 'Rapid assessment and severity scoring.',
        icon: 'fa-user-clock'
    },
    'allocation-view': {
        img: 'https://images.unsplash.com/photo-1512678080530-7760d81faba6?auto=format&fit=crop&w=1600&q=80',
        title: 'Bed & Room Allocation',
        subtitle: 'Context-aware resource matching.',
        icon: 'fa-bed'
    },
    'doctor-view': {
        img: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1600&q=80',
        title: 'Doctor Workbench',
        subtitle: 'AI-assisted diagnostics and clinical notes.',
        icon: 'fa-user-md'
    },
    'patient-portal-view': {
        img: 'https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&w=1600&q=80',
        title: 'Patient Companion',
        subtitle: 'Personalized recovery guidance and chatbot.',
        icon: 'fa-mobile-alt'
    },
    'admin-view': {
        img: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1600&q=80',
        title: 'Administration',
        subtitle: 'Staff management and system configuration.',
        icon: 'fa-user-cog'
    },
    // Dashboard handles its own dynamic carousel
    'dashboard-view': null,
    'appointments-view': {
        img: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1600&q=80',
        title: 'Appointments',
        subtitle: 'Scheduling and calendar management.',
        icon: 'fa-calendar-alt'
    },
    'map-view': {
        img: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1600&q=80',
        title: 'Live Digital Twin',
        subtitle: 'Real-time hospital spatial visualization.',
        icon: 'fa-map-marked-alt'
    }
};

export class HeroManager {
    constructor() {
        this.imgEl = document.getElementById('hero-image');
        this.titleEl = document.getElementById('hero-title');
        this.subtitleEl = document.getElementById('hero-subtitle');
        this.textContainer = document.querySelector('.hero-text');

        console.log("[HeroManager] Initialized. Image Element:", this.imgEl);

        this.carouselIndex = 0;
        this.carouselInterval = null;
        this.isDashboard = true; // Start on dashboard

        // Init Carousel
        this.startCarousel();
    }

    update(viewId) {
        console.log(`[HeroManager] Updating for view: ${viewId}`);
        this.isDashboard = (viewId === 'dashboard-view');

        if (this.isDashboard) {
            this.startCarousel();
            return;
        }

        // If not dashboard, stop carousel and show static view config
        this.stopCarousel();
        const config = VIEW_CONFIG[viewId];
        if (config) {
            this.transitionTo(config.img, config.title, config.subtitle, config.icon);
        }
    }

    transitionTo(imgUrl, title, subtitle, icon) {
        console.log(`[HeroManager] Transitioning to: ${title} (${imgUrl})`);

        // Reset state for new attempt
        this.resetFallback();

        // DIRECT SCRIPTING - No Fades (Debugging)
        this.imgEl.src = imgUrl;
        this.titleEl.innerText = title;
        this.subtitleEl.innerText = subtitle;

        // Fade In (on load)
        this.imgEl.onload = () => {
            // Safety: If loaded but broken (width=0), force fallback
            if (this.imgEl.naturalWidth === 0) {
                console.warn("[HeroManager] Image loaded but width is 0. Using fallback.");
                this.showFallback(icon);
                return;
            }
            console.log("[HeroManager] Image Loaded Successfully.");
            this.fadeIn();
        };

        this.imgEl.onerror = (e) => {
            console.error("[HeroManager] Error loading image:", imgUrl, e);
            // Fallback to CSS/Icon
            this.showFallback(icon);
        };

        // Safety timeout: If nothing happens in 2s, show fallback
        setTimeout(() => {
            if (!this.imgEl.complete || this.imgEl.naturalWidth === 0) {
                console.log("[HeroManager] Image timeout/stuck. Showing fallback.");
                this.showFallback(icon);
            }
        }, 2000);
    }

    fadeIn() {
        // No-op
    }

    showFallback(icon) {
        this.imgEl.style.display = 'none';

        // Remove existing fallback if any
        let fallback = document.querySelector('.hero-fallback');
        if (fallback) fallback.remove();

        const container = document.querySelector('.hero-container');
        fallback = document.createElement('div');
        fallback.className = 'hero-fallback';
        fallback.innerHTML = `<i class="fas ${icon || 'fa-heartbeat'}"></i>`;

        // Insert behind text but in front of background
        container.insertBefore(fallback, this.textContainer);
    }

    resetFallback() {
        this.imgEl.style.display = 'block';
        let fallback = document.querySelector('.hero-fallback');
        if (fallback) fallback.remove();
    }

    startCarousel() {
        if (this.carouselInterval) return; // Already running

        // Render first immediately
        this.renderCarouselItem();

        // Rotate every 5 seconds
        this.carouselInterval = setInterval(() => {
            this.carouselIndex = (this.carouselIndex + 1) % SPECIALTIES.length;
            this.renderCarouselItem();
        }, 5000);
    }

    stopCarousel() {
        if (this.carouselInterval) {
            clearInterval(this.carouselInterval);
            this.carouselInterval = null;
        }
    }

    renderCarouselItem() {
        const item = SPECIALTIES[this.carouselIndex];
        this.transitionTo(item.img, item.title, item.subtitle, item.icon);
    }
}
