import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronRight } from 'lucide-react';
import type { NavCategoryConfig } from '@/config/womenCatalog';
import { useCatalogNavigation, type NavigateToCollectionInput } from '@/context/CatalogNavigationContext';
import '@/styles/mega-menu.css';

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

export interface MegaMenuProps {
  category: NavCategoryConfig | null;
  activeGroupId: string;
  onSelectGroup: (groupId: string) => void;
  onClose: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

/**
 * Wide editorial women's fashion Mega Menu anchored beneath the AOTMS Navbar.
 * Left champagne panel selects category groups; right ivory grid renders 4:5 editorial cards.
 */
export function MegaMenu({
  category,
  activeGroupId,
  onSelectGroup,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: MegaMenuProps) {
  const shouldReduceMotion = useReducedMotion();
  const { navigateToCollection } = useCatalogNavigation();

  const groups = category?.groups ?? [];
  const activeGroup = groups.find((g) => g.id === activeGroupId) ?? groups[0] ?? null;

  const handleNavigate = (target: NavigateToCollectionInput) => {
    onClose();
    navigateToCollection(target);
  };

  return (
    <AnimatePresence>
      {category && activeGroup && (
        <motion.div
          className="aotms-mega"
          role="region"
          aria-label={`${category.label} women's collections`}
          initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: SILK_EASE }}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
        >
          <div className="aotms-mega__inner">
            <aside className="aotms-mega__sidebar" aria-label={`${category.label} subcategories`}>
              <div className="aotms-mega__group-list">
                {groups.map((group) => {
                  const isActive = group.id === activeGroup.id;
                  return (
                    <button
                      key={group.id}
                      type="button"
                      className={[
                        'aotms-mega__group-btn',
                        isActive ? 'aotms-mega__group-btn--active' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      onMouseEnter={() => onSelectGroup(group.id)}
                      onFocus={() => onSelectGroup(group.id)}
                      onClick={() => onSelectGroup(group.id)}
                    >
                      <span>{group.title}</span>
                      <ChevronRight size={14} strokeWidth={1.6} aria-hidden="true" />
                    </button>
                  );
                })}
              </div>

              {category.target && (
                <div className="aotms-mega__sidebar-footer">
                  <button
                    type="button"
                    className="aotms-mega__view-all"
                    onClick={() => handleNavigate(category.target!)}
                  >
                    <span>Explore All {category.label}</span>
                    <ArrowRight size={13} strokeWidth={1.7} aria-hidden="true" />
                  </button>
                </div>
              )}
            </aside>

            <div className="aotms-mega__content">
              <div className="aotms-mega__content-head">
                <h2 className="aotms-mega__content-title">{activeGroup.title}</h2>
                <button
                  type="button"
                  className="aotms-mega__view-all"
                  onClick={() => handleNavigate(activeGroup.viewAllTarget)}
                >
                  <span>View Collection</span>
                  <ArrowRight size={13} strokeWidth={1.7} aria-hidden="true" />
                </button>
              </div>

              <div
                className={[
                  'aotms-mega__grid',
                  activeGroup.cards.length >= 5 ? 'aotms-mega__grid--5' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {activeGroup.cards.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    className="aotms-mega__card"
                    onClick={() => handleNavigate(card.target)}
                  >
                    <div className="aotms-mega__card-media">
                      <img
                        src={card.image.src}
                        alt={card.title}
                        width={card.image.width}
                        height={card.image.height}
                        loading="lazy"
                        decoding="async"
                        className="aotms-mega__card-img"
                        style={
                          card.objectPosition
                            ? { objectPosition: card.objectPosition }
                            : undefined
                        }
                      />
                    </div>
                    <span className="aotms-mega__card-title">{card.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
