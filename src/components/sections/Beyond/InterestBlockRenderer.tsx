import { Icon, MediaFrame } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { InterestBlock } from '@/types/portfolio';

export interface InterestBlockRendererProps {
  blocks: readonly InterestBlock[];
  onOpenPiano: () => void;
}

/**
 * Tactile miniature piano-key trigger sitting inline beside the Pianist interest.
 * Connects directly to OverlayContext piano state to open the lazy-loaded PianoModal.
 */
function PianoKeyTrigger({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      data-cursor="button"
      data-piano-trigger="true"
      onClick={onClick}
      aria-label="Open interactive piano"
      className="group inline-flex items-center gap-3 rounded-pill border border-border-strong bg-bg-primary py-1.5 pl-2 pr-3.5 text-text-primary transition-[border-color,background-color,transform] duration-200 hover:border-accent hover:bg-surface-card active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent"
    >
      {/* Tactile 3-white / 2-black miniature keys */}
      <span
        aria-hidden="true"
        className="relative flex h-6 w-10 items-stretch overflow-hidden rounded-[4px] border border-border-strong bg-white p-[1px] gap-[1px]"
      >
        <span className="h-full flex-1 rounded-[1px] bg-white transition-transform duration-150 group-hover:translate-y-[1px]" />
        <span className="h-full flex-1 rounded-[1px] bg-white transition-transform duration-150 delay-75 group-hover:translate-y-[1px]" />
        <span className="h-full flex-1 rounded-[1px] bg-white transition-transform duration-150 delay-150 group-hover:translate-y-[1px]" />
        <span className="absolute top-0 left-[25%] h-[58%] w-[19%] rounded-b-[2px] bg-text-primary transition-colors duration-200 group-hover:bg-accent" />
        <span className="absolute top-0 left-[56%] h-[58%] w-[19%] rounded-b-[2px] bg-text-primary transition-colors duration-200 group-hover:bg-accent" />
      </span>

      <span className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-text-primary">
        Play keys
      </span>
    </button>
  );
}

/**
 * Extensible data-driven renderer for Section 05 — Beyond Engineering.
 * Handles interests today and seamlessly supports image, audio, video, story,
 * and creative-project blocks added to src/data/interests.ts in the future.
 */
export function InterestBlockRenderer({ blocks, onOpenPiano }: InterestBlockRendererProps) {
  const interestItems = blocks.filter(
    (block): block is Extract<InterestBlock, { kind: 'interest' }> =>
      block.kind === 'interest',
  );
  const richBlocks = blocks.filter((block) => block.kind !== 'interest');

  return (
    <div className="flex flex-col gap-12">
      {/* Expressive editorial interest index (not a generic card grid) */}
      <ul className="flex flex-col" role="list">
        {interestItems.map((item, index) => (
          <li
            key={item.id}
            className={cn(
              'group/interest flex flex-wrap items-center justify-between gap-4 border-t border-border-hairline py-5 transition-[background-color,border-color] duration-300 hover:bg-bg-secondary/45 sm:px-2 sm:py-6',
              index === interestItems.length - 1 && 'border-b',
            )}
          >
            <div className="flex items-baseline gap-4 sm:gap-6">
              <span className="tabular-nums font-mono text-xs font-semibold tracking-[0.08em] text-text-muted transition-colors duration-200 group-hover/interest:text-accent">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="font-display text-[clamp(1.5rem,3.6vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.03em] text-text-primary">
                {item.label}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {item.note ? (
                <span className="font-body text-sm text-text-muted">{item.note}</span>
              ) : null}

              {item.triggersPiano ? <PianoKeyTrigger onClick={onOpenPiano} /> : null}
            </div>
          </li>
        ))}
      </ul>

      {/* Future extensible media, audio, video, story & creative-project blocks */}
      {richBlocks.length > 0 ? (
        <div className="grid gap-8 md:grid-cols-2">
          {richBlocks.map((block) => {
            switch (block.kind) {
              case 'image':
                return (
                  <figure key={block.id} className="flex flex-col gap-3">
                    <MediaFrame
                      asset={block.asset}
                      placeholderLabel={block.title}
                      placeholderVariant="media"
                      aspectRatio={block.placeholderRatio}
                    />
                    {block.caption ? (
                      <figcaption className="font-body text-xs text-text-muted">
                        {block.caption}
                      </figcaption>
                    ) : null}
                  </figure>
                );

              case 'audio':
                return (
                  <div
                    key={block.id}
                    className="flex flex-col gap-3 border-t border-border-hairline pt-5"
                  >
                    <h3 className="font-display text-lg font-bold text-text-primary">
                      {block.title}
                    </h3>
                    {block.description ? (
                      <p className="font-body text-sm text-text-muted">{block.description}</p>
                    ) : null}
                    {block.src ? (
                      <audio controls preload="none" src={block.src} className="w-full" />
                    ) : (
                      <p className="font-mono text-xs uppercase tracking-[0.1em] text-text-muted">
                        Audio track slot
                      </p>
                    )}
                  </div>
                );

              case 'video':
                return (
                  <div key={block.id} className="flex flex-col gap-3">
                    <MediaFrame
                      asset={block.poster}
                      placeholderLabel={block.title}
                      placeholderVariant="video"
                      aspectRatio="16 / 9"
                    />
                    {block.caption ? (
                      <p className="font-body text-xs text-text-muted">{block.caption}</p>
                    ) : null}
                  </div>
                );

              case 'story':
                return (
                  <article
                    key={block.id}
                    className="flex flex-col gap-2 border-t border-border-hairline pt-5"
                  >
                    {block.date ? (
                      <span className="font-mono text-xs text-text-muted">{block.date}</span>
                    ) : null}
                    <h3 className="font-display text-xl font-bold text-text-primary">
                      {block.title}
                    </h3>
                    <p className="font-body text-sm leading-relaxed text-text-muted">
                      {block.body}
                    </p>
                  </article>
                );

              case 'creative-project':
                return (
                  <div
                    key={block.id}
                    className="flex flex-col gap-2 border-t border-border-hairline pt-5"
                  >
                    <h3 className="font-display text-xl font-bold text-text-primary">
                      {block.title}
                    </h3>
                    <p className="font-body text-sm leading-relaxed text-text-muted">
                      {block.description}
                    </p>
                    {block.href ? (
                      <a
                        href={block.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="interactive"
                        className="mt-1 inline-flex w-fit items-center gap-1.5 font-body text-sm font-semibold text-text-primary underline underline-offset-4 hover:text-accent"
                      >
                        Explore
                        <Icon name="arrow-up-right" size={14} />
                      </a>
                    ) : null}
                  </div>
                );
            }
          })}
        </div>
      ) : null}
    </div>
  );
}
