"use client";

import { useContext, useRef, useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import Link from "next/link";
import { IconChevronLeft, IconChevronRight, IconArrowRight } from "@tabler/icons-react";
import { MenuContext } from "@/context/MenuContext";
import { useLocale } from "@/context/LocaleContext";
import { SUBMENU_DATA, MAIN_NAV_ITEMS } from "@/data/navigation";
import { SubmenuItem } from "./SubmenuItem";

// Swiper styles
import "swiper/css";
import "swiper/css/navigation";

const NAV_ORDER = MAIN_NAV_ITEMS.map((item) => item.slug || item.id);

const slideVariants = {
  enter: (dir) => ({
    x: dir === 0 ? 0 : dir > 0 ? 35 : -35,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (dir) => ({
    x: dir === 0 ? 0 : dir > 0 ? -35 : 35,
    opacity: 0,
  }),
};

export function Submenu() {
  const { subMenu, setSubMenu, cancelCloseSubmenu, scheduleCloseSubmenu, navItems } =
    useContext(MenuContext);
  const { locale, localizedHref, t } = useLocale();
  const items = navItems || MAIN_NAV_ITEMS;

  const activeData = subMenu
    ? (SUBMENU_DATA[subMenu] || SUBMENU_DATA[items.find((it) => it.slug === subMenu || it.id === subMenu)?.category_id])
    : null;
  const shouldShow = Boolean(activeData);

  const normLocale = String(locale || "en").toLowerCase();
  const visibleSections = (activeData?.sections || []).filter(
    (sec) =>
      !Array.isArray(sec.available_locales) ||
      sec.available_locales.includes(normLocale),
  );

  // Swiper instance & scroll states
  const [swiper, setSwiper] = useState(null);
  const [canGoPrev, setCanGoPrev] = useState(false);
  const [canGoNext, setCanGoNext] = useState(false);

  const handleSwiperUpdate = useCallback((s) => {
    if (!s || s.destroyed) return;
    const isLocked = Boolean(s.isLocked);
    const progress = s.progress ?? (s.isBeginning ? 0 : s.isEnd ? 1 : 0.5);
    const hasNext = !isLocked && !s.isEnd && progress < 0.99;
    const hasPrev = !isLocked && !s.isBeginning && progress > 0.01;

    setCanGoPrev(hasPrev);
    setCanGoNext(hasNext);
  }, []);

  const handlePrev = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (swiper && !swiper.destroyed) {
      swiper.slidePrev();
      setTimeout(() => handleSwiperUpdate(swiper), 60);
    }
  };

  const handleNext = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (swiper && !swiper.destroyed) {
      swiper.slideNext();
      setTimeout(() => handleSwiperUpdate(swiper), 60);
    }
  };

  // Reset scroll states when submenu category changes
  useEffect(() => {
    setCanGoPrev(false);
    setCanGoNext(false);
  }, [subMenu]);

  // Track hover direction between submenu categories
  const navOrder = items.map((item) => item.slug || item.category_id || item.id);
  const currentIndex = subMenu ? navOrder.indexOf(subMenu) : -1;
  const prevIndexRef = useRef(currentIndex);
  const [direction, setDirection] = useState(0);

  useEffect(() => {
    if (currentIndex !== -1 && prevIndexRef.current !== -1) {
      if (currentIndex > prevIndexRef.current) {
        setDirection(1); // moved to the right
      } else if (currentIndex < prevIndexRef.current) {
        setDirection(-1); // moved to the left
      }
    } else {
      setDirection(0); // initial open
    }
    prevIndexRef.current = currentIndex;
  }, [currentIndex]);

  // Flatten all locale-visible section items into a single scrollable row
  const singleRowParent =
    visibleSections.length === 1
      ? visibleSections[0].parent || activeData?.parent
      : activeData?.parent;
  const singleRowItems =
    visibleSections.length > 0
      ? visibleSections.flatMap((sec) => sec.items || [])
      : activeData?.items || [];

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          key="submenu-container"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          onMouseEnter={cancelCloseSubmenu}
          onMouseLeave={() => setSubMenu(null)}
          className="absolute left-0 right-0 top-full z-50 bg-wbk-white border-b border-wbk-lightgrey shadow-xl overflow-hidden before:absolute before:-top-4 before:left-0 before:right-0 before:h-4 before:content-['']"
        >
          <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-5">
            <AnimatePresence mode="wait" custom={direction}>
              {activeData && (
                <motion.div
                  key={`${subMenu}-${normLocale}`}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.2, ease: [0.25, 1, 0.5, 1] }}
                  className="w-full flex justify-start"
                >
                  <div className="w-full">
                    {/* Content: Vertical secondary links ("More") OR unified single-row scrollable slider */}
                    {activeData.layout === "vertical-links" ? (
                      <div className="w-full max-w-[330px] xl:max-w-[360px] flex flex-col divide-y divide-wbk-lightgrey/60">
                        {activeData.items?.map((link) => (
                          <Link
                            key={link.id || link.href}
                            href={localizedHref(link.href)}
                            onClick={() => setSubMenu(null)}
                            className="group flex items-center justify-between py-2.5 px-2.5 text-xs font-medium uppercase tracking-[0.13em] text-wbk-black hover:text-wbk-green hover:bg-[#FAF8F5] transition-colors"
                          >
                            <span>{link.labelKey ? t(link.labelKey, link.label) : link.label}</span>
                            <IconArrowRight
                              size={14}
                              className="text-wbk-brown/50 group-hover:text-wbk-green group-hover:translate-x-1 transition-all"
                            />
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="relative w-full min-w-0">
                        <Swiper
                          key={`${subMenu}-${normLocale}`}
                          modules={[Navigation]}
                          slidesPerView="auto"
                          spaceBetween={20}
                          observer={true}
                          observeParents={true}
                          watchSlidesProgress={true}
                          onSwiper={(s) => {
                            setSwiper(s);
                            handleSwiperUpdate(s);
                            setTimeout(() => handleSwiperUpdate(s), 80);
                          }}
                          onSlideChange={(s) => handleSwiperUpdate(s)}
                          onProgress={(s) => handleSwiperUpdate(s)}
                          onResize={(s) => handleSwiperUpdate(s)}
                          onLock={() => {
                            setCanGoPrev(false);
                            setCanGoNext(false);
                          }}
                          onUnlock={(s) => handleSwiperUpdate(s)}
                          className="!overflow-hidden w-full h-full"
                        >
                          {singleRowItems?.map((item, idx) => (
                            <SwiperSlide
                              key={`${subMenu}-item-${idx}`}
                              className="!w-[230px] xl:!w-[245px] !h-auto flex flex-col"
                            >
                              <SubmenuItem
                                title={item.title}
                                titleKey={item.titleKey}
                                image={item.image}
                                hoverImage={item.hoverImage}
                                href={item.href}
                                price={item.price}
                                onClick={() => setSubMenu(null)}
                              />
                            </SwiperSlide>
                          ))}

                          {/* Parent "All ..." overview card placed at the very end */}
                          {singleRowParent && (
                            <SwiperSlide
                              key={`${subMenu}-parent-all`}
                              className="!w-[230px] xl:!w-[245px] !h-auto flex flex-col"
                            >
                              <SubmenuItem
                                isParent
                                title={singleRowParent.title}
                                titleKey={singleRowParent.titleKey}
                                href={singleRowParent.href}
                                tagline={singleRowParent.tagline}
                                taglineKey={singleRowParent.taglineKey}
                                onClick={() => setSubMenu(null)}
                              />
                            </SwiperSlide>
                          )}
                        </Swiper>

                        {/* Small green left navigation arrow */}
                        <button
                          type="button"
                          onClick={handlePrev}
                          aria-label="Previous items"
                          className={`absolute -left-3 top-1/2 -translate-y-1/2 z-50 flex h-7 w-7 items-center justify-center rounded-full bg-wbk-green text-wbk-black shadow-md hover:bg-wbk-black hover:text-wbk-white transition-all duration-200 cursor-pointer ${
                            canGoPrev
                              ? "opacity-100 scale-100 pointer-events-auto"
                              : "opacity-0 scale-75 pointer-events-none"
                          }`}
                        >
                          <IconChevronLeft size={16} />
                        </button>

                        {/* Small green right navigation arrow */}
                        <button
                          type="button"
                          onClick={handleNext}
                          aria-label="Next items"
                          className={`absolute -right-2.5 top-1/2 -translate-y-1/2 z-50 flex h-7 w-7 items-center justify-center rounded-full bg-wbk-green text-wbk-black shadow-md hover:bg-wbk-black hover:text-wbk-white transition-all duration-200 cursor-pointer ${
                            canGoNext
                              ? "opacity-100 scale-100 pointer-events-auto"
                              : "opacity-0 scale-75 pointer-events-none"
                          }`}
                        >
                          <IconChevronRight size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
