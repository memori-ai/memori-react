// MediaItemWidget.tsx — Main Media Item Widget file for rendering various types of media inside Memori
import type { Medium } from '@memori.ai/memori-api-client/dist/types';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  memo,
  useRef,
} from 'react';
import { getResourceUrl } from '../../helpers/media';
import {
  withLinksOpenInNewTab,
  stripHTML,
  stripDocumentAttachmentTags,
  isAssetOnlyDocumentAttachment,
  getDocumentAttachmentAssetUrl,
} from '../../helpers/utils';
import { getTranslation } from '../../helpers/translations';
import {
  INSTRUCTION_PROPOSAL_MIME_TYPE,
  prismSyntaxLangs,
} from '../../helpers/constants';
import ModelViewer from '../CustomGLBModelViewer/ModelViewer';
import Snippet from '../Snippet/Snippet';
import InstructionProposalCard, {
  hasInstructionProposalCard,
} from '../InstructionProposalCard/InstructionProposalCard';
import { Card, Modal } from '@memori.ai/ui';
import { File, Volume2, Link as LinkIcon } from 'lucide-react';
import cx from 'classnames';
import { ellipsis } from 'ellipsed';

import type {
  MediaItemWidgetProps as Props,
  MediaItem,
  RenderMediaItemProps,
  RenderSnippetItemProps,
  LinkPreviewInfo,
} from './MediaItemWidget.types';
import {
  formatBytes,
  getFileExtensionFromUrl,
  getDocumentBadgeLabel,
  countLines,
  shouldUseDarkFileCard,
  fetchLinkPreview,
  getContentSize,
  normalizeUrl,
  getImageDisplaySource,
  FALLBACK_IMAGE_BASE64,
  TEXT_FILE_EXTENSIONS,
  isHtmlWebLink,
} from './MediaItemWidget.utils';
import { DocumentCard } from './DocumentCard';
import { MediaPreviewModal } from './MediaPreviewModal';

export type {
  LinkPreviewInfo,
  ILinkPreviewInfo,
} from './MediaItemWidget.types';
export type { Props };

// List of code mime types from Prism's available languages
const CODE_MIME_TYPES = prismSyntaxLangs.map(l => l.mimeType);

/** Image MIME types that open in the preview modal on click (when mediumID + onClick are set) */
const IMAGE_MODAL_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/jpg',
  'image/gif',
] as const;

function isImageMime(mimeType: string): boolean {
  return (IMAGE_MODAL_MIME_TYPES as readonly string[]).includes(mimeType);
}

// RenderMediaItem — Renders the suitable content for a Medium (images, files, html, code, audio, video…)
export const RenderMediaItem = memo(function RenderMediaItem({
  isChild: _isChild = false,
  item,
  sessionID,
  tenantID,
  preview = false,
  baseURL,
  apiURL,
  onClick: _onClick,
  customMediaRenderer,
  descriptionOneLine = false,
  onLinkPreviewInfo,
}: RenderMediaItemProps): React.ReactElement | null {
  // State for "copy to clipboard" notification for snippets
  const [copyNotification, setCopyNotification] = useState(false);
  // State for fallback image
  const [imageError, setImageError] = useState(false);
  // Link preview info (site title, description, image, etc)
  const [link, setLink] = useState<
    (LinkPreviewInfo & { urlKey: string }) | null
  >(null);
  // Persistent ref for onLinkPreviewInfo callback
  const onLinkPreviewInfoRef = useRef(onLinkPreviewInfo);
  onLinkPreviewInfoRef.current = onLinkPreviewInfo;

  // Get URL with possible session/tenant/base/api
  const resourceUrl = getResourceUrl({
    resourceURI: item.url,
    sessionID,
    tenantID,
    baseURL,
    apiURL,
  });

  // Normalize URL (strip protocol, etc)
  const normURL = normalizeUrl(item.url);

  // Fetch link preview info for HTML links, only if relevant and not already loaded
  useEffect(() => {
    if (
      !isHtmlWebLink(item) ||
      !normURL ||
      normURL === link?.urlKey ||
      !baseURL
    ) {
      return;
    }
    let cancelled = false;
    fetchLinkPreview(normURL, baseURL).then(siteInfo => {
      if (cancelled) return;
      setLink(
        siteInfo
          ? ({ ...siteInfo, urlKey: normURL } as LinkPreviewInfo & {
              urlKey: string;
            })
          : null
      );
      if (siteInfo && onLinkPreviewInfoRef.current) {
        onLinkPreviewInfoRef.current(siteInfo);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [item, baseURL, normURL, link?.urlKey]);

  // Custom renderer for media type, overrides our logic
  const customRenderer = customMediaRenderer?.(item.mimeType);
  if (customRenderer) {
    return customRenderer;
  }

  // Media type detection flags
  const isCodeSnippet = CODE_MIME_TYPES.includes(item.mimeType);
  const isHTML = item.mimeType === 'text/html';
  const isDocumentAttachment = item.properties?.isDocumentAttachment === true;
  const isAttachedFile = item.properties?.isAttachedFile === true;

  // Single source of truth for image display (resource URL, base64, or rgb/rgba)
  const imageDisplay = getImageDisplaySource(item, resourceUrl);
  const { src: imageSrc, isRgb: isImageRGB } = imageDisplay;

  // Link preview fields (title, description, video, image)
  const linkTitle =
    item.title && item.title.length > 0 ? item.title : link?.title;
  const linkDescription = link?.description;
  const linkVideo = link?.video;
  const linkImage = link?.image ?? link?.images?.[0];

  /**
   * Render the actual content for a media item based on its MIME type
   */
  const renderMediaContent = useCallback(
    (medium: Medium & { type?: string }) => {
      // Get resource url for this medium
      const url = getResourceUrl({
        resourceURI: medium.url,
        sessionID,
        tenantID,
        baseURL,
        apiURL,
      });

      switch (medium.mimeType) {
        // Render images (RGB images as colored swatches)
        case 'image/jpeg':
        case 'image/png':
        case 'image/jpg':
        case 'image/gif':
          return isImageRGB ? (
            <picture className="memori-media-item--figure">
              <div
                className="memori-media-item--rgb-item"
                style={{ backgroundColor: medium.url }}
              />
            </picture>
          ) : (
            <picture className="memori-media-item--figure">
              {!preview && imageSrc && (
                <source srcSet={imageSrc} type={medium.mimeType} />
              )}
              <img
                className="memori-motion-fade-in"
                alt={medium.title}
                src={imageError || !imageSrc ? FALLBACK_IMAGE_BASE64 : imageSrc}
                onError={() => setImageError(true)}
              />
            </picture>
          );

        // Render video types
        case 'video/mp4':
        case 'video/quicktime':
        case 'video/avi':
        case 'video/mpeg':
          return (
            <div className="memori-media-item--video-container">
              <video
                className="memori-media-item--video-player"
                controls
                src={url}
                title={medium.title}
              >
                {/* Quicktime special fallback for .mp4 */}
                {medium.mimeType === 'video/quicktime' && (
                  <source src={medium.url} type="video/mp4" />
                )}
                <source src={medium.url} type={medium.mimeType} />
                Your browser does not support this video format.
              </video>
              {/* Play overlay icon (hidden by default) */}
              <div className="memori-media-item--video-overlay hidden">
                <svg
                  className="memori-media-item--play-icon"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>
          );

        // Render audio types (shows a sound icon + audio controls)
        case 'audio/mpeg3':
        case 'audio/wav':
        case 'audio/mpeg':
          return (
            <div className="memori-media-item--audio-container">
              <div className="memori-media-item--audio-icon">
                <Volume2 />
              </div>
              <audio
                className="memori-media-item--audio-player"
                controls
                src={url}
              />
            </div>
          );

        // Render 3D models (GLB only)
        case 'model/gltf-binary':
          return (
            <div className="memori-media-item--model-container">
              <div className="memori-media-item--model-viewer">
                <ModelViewer
                  src={url}
                  alt=""
                  poster="data:image/png;base64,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"
                />
              </div>
            </div>
          );

        // Plain text: snippet preview (same UX as other media / code)
        case 'text/plain':
          return medium.content ? (
            <Snippet preview medium={medium} />
          ) : (
            <DocumentCard
              title={medium.title || 'File'}
              badge={getDocumentBadgeLabel(medium.mimeType, medium.title)}
              meta={(() => {
                const size = getContentSize(medium);
                return size != null && size > 0 ? formatBytes(size) : null;
              })()}
              icon={<File className="memori-media-item--document-icon-svg" />}
            />
          );

        // HTML files are now handled as file cards (rendered above in the isFile check)
        // This case is kept for backwards compatibility but should not be reached
        case 'text/html':
          // Fallback to file card - HTML files are handled in the file card section above
          return (
            <DocumentCard
              title={medium.title || 'File'}
              badge={getDocumentBadgeLabel(medium.mimeType, medium.title)}
              meta={(() => {
                const size = getContentSize(medium);
                return size != null && size > 0 ? formatBytes(size) : null;
              })()}
              icon={<File className="memori-media-item--document-icon-svg" />}
            />
          );

        // Generic fallback: Render a document card for unknown types
        default:
          return (
            <DocumentCard
              title={medium.title || 'File'}
              badge={getDocumentBadgeLabel(medium.mimeType, medium.title)}
              meta={(() => {
                const size = getContentSize(medium);
                return size != null && size > 0 ? formatBytes(size) : null;
              })()}
              icon={<File className="memori-media-item--document-icon-svg" />}
            />
          );
      }
    },
    [
      sessionID,
      tenantID,
      baseURL,
      apiURL,
      preview,
      imageSrc,
      imageError,
      isImageRGB,
      linkImage,
      linkVideo,
    ]
  );

  // Extension and file detection helpers
  const fileExtensionFromUrl = getFileExtensionFromUrl(normURL || item.url);
  const fileExtension = getDocumentBadgeLabel(
    item.mimeType,
    item.title,
    normURL || item.url
  );
  const isFile = shouldUseDarkFileCard(
    item,
    fileExtensionFromUrl,
    item.mimeType
  );
  // Text file detection for line counting
  const isTextFile = (TEXT_FILE_EXTENSIONS as readonly string[]).includes(
    fileExtension || ''
  );
  const isWebLink = isHtmlWebLink(item);
  const documentBadge = isWebLink ? 'Link' : fileExtension;
  const documentIcon = isWebLink ? (
    <LinkIcon className="memori-media-item--document-icon-svg" />
  ) : (
    <File className="memori-media-item--document-icon-svg" />
  );

  // Derive line count and line label for text files
  const lineCount =
    isTextFile && item.content ? countLines(item.content) : null;
  const lineText =
    lineCount !== null
      ? lineCount === 1
        ? '1 line'
        : `${lineCount} lines`
      : null;

  // File-like cards that are NOT code: render as clickable file cards
  if (isFile && !isCodeSnippet) {
    const contentSize = getContentSize(item);
    const sizeText =
      contentSize != null && contentSize > 0 ? formatBytes(contentSize) : null;
    const displayName = item.title || linkTitle || 'File';
    const metaParts = [lineText, sizeText].filter(Boolean);
    const metaLine = metaParts.length > 0 ? metaParts.join(' · ') : null;

    // Asset-only attachments (e.g. Office native files) open via URL, not modal
    const isAssetOnlyAttachment = isAssetOnlyDocumentAttachment(item);

    // Document attachments and attached files should open in modal, not as links
    if (
      (isDocumentAttachment || isAttachedFile) &&
      item.mediumID &&
      _onClick &&
      !isAssetOnlyAttachment
    ) {
      return (
        <div
          onClick={() => _onClick(item)}
          className="memori-media-item--link memori-media-item--document-link"
          style={{ cursor: 'pointer' }}
          title={displayName}
          role="button"
          tabIndex={0}
          aria-label={displayName}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              _onClick(item);
            }
          }}
        >
          <DocumentCard
            title={displayName}
            badge={documentBadge}
            meta={metaLine}
            icon={documentIcon}
          />
        </div>
      );
    }

    // Build href: open in new tab (never modal). Use URL, or blob for content-only items.
    const getFileCardHref = (): string => {
      const assetUrl = getDocumentAttachmentAssetUrl(item);
      if (assetUrl) {
        return (
          getResourceUrl({
            resourceURI: assetUrl,
            sessionID,
            tenantID,
            baseURL,
            apiURL,
          }) ||
          assetUrl ||
          '#'
        );
      }
      if (isHTML && item.content) {
        let htmlContent = item.content;
        if (
          item.properties?.isDocumentAttachment ||
          htmlContent.includes('document_attachment') ||
          htmlContent.includes('<document_attachment')
        ) {
          if (htmlContent.includes('&lt;') || htmlContent.includes('&quot;')) {
            htmlContent = stripHTML(htmlContent) || htmlContent;
          }
          htmlContent = stripDocumentAttachmentTags(htmlContent);
        }
        const blob = new Blob([htmlContent], { type: 'text/html' });
        return URL.createObjectURL(blob);
      }
      if (item.content) {
        const blob = new Blob([item.content], {
          type: item.mimeType || 'text/plain',
        });
        return URL.createObjectURL(blob);
      }
      return '#';
    };

    const hrefUrl = getFileCardHref();

    return (
      <a
        href={hrefUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="memori-media-item--link memori-media-item--document-link"
        title={displayName}
      >
        <DocumentCard
          title={displayName}
          badge={documentBadge}
          meta={metaLine}
          icon={documentIcon}
        />
      </a>
    );
  }

  // Inline previews for code snippets and plain text: Card with preview, click opens modal (same as other media)
  const isPreviewableText =
    (isCodeSnippet || item.mimeType === 'text/plain') && !!item.content;
  if (isPreviewableText && item.mediumID && _onClick) {
    return (
      <div
        className="memori-media-item--link"
        style={{ cursor: 'pointer' }}
        onClick={() => _onClick(item)}
        title={item.title}
        role="button"
        tabIndex={0}
        aria-label={item.title || 'Open preview'}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            _onClick(item);
          }
        }}
      >
        <Card hoverable cover={renderMediaContent(item)} title={item.title} />
      </div>
    );
  }

  // HTML file with link info / preview or video/image: render card with link preview (image, video, description)
  if (isWebLink && (linkImage || linkVideo || linkDescription)) {
    // Compute card cover image/video src
    const coverSrc =
      linkImage?.includes('data:image') === true
        ? undefined
        : linkImage?.startsWith('https')
          ? linkImage
          : linkImage
            ? `https://${linkImage.replace('http://', '')}`
            : undefined;

    return (
      <a
        href={item.url || '#'}
        target="_blank"
        rel="noopener noreferrer"
        className="memori-media-item--link"
        title={linkTitle}
      >
        <Card
          hoverable
          className={cx('memori-media-item--card', {
            'memori-media-item--card-description-oneline': descriptionOneLine,
            'memori-media-item--card-has-image': !!linkImage,
            'memori-media-item--card-has-video': !!linkVideo,
          })}
          cover={
            linkVideo ? (
              <iframe
                width="100%"
                height="100%"
                src={linkVideo}
                title="Video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : linkImage ? (
              <img
                className="memori-media-item--card-cover-img memori-motion-fade-in"
                src={coverSrc}
                alt={linkTitle}
              />
            ) : (
              <div className="memori-media-item--card-cover-icon">
                <LinkIcon className="memori-media-item--icon" />
              </div>
            )
          }
          title={linkTitle}
          description={linkDescription}
        />
      </a>
    );
  }

  // Run ellipsed.js to clamp link card description, only when a linkDescription is present
  useEffect(() => {
    if (!linkDescription) return;
    const t = setTimeout(() => {
      ellipsis('.memori-media-item--card .memori-card--description', 3, {
        responsive: true,
      });
    }, 300);
    return () => clearTimeout(t);
  }, [linkDescription, item.mediumID]);

  // -------------------------------------------------------------------------
  // Image link flow: images with mediumID open in preview modal on click
  // -------------------------------------------------------------------------
  if (isImageMime(item.mimeType)) {
    if (isImageRGB) {
      return (
        <Card
          hoverable
          className="memori-media-item--card memori-media-item--image"
          cover={renderMediaContent(item)}
        />
      );
    }
    if (item.mediumID && _onClick) {
      return (
        <div
          onClick={() => _onClick(item)}
          className="memori-media-item--link memori-media-item--image-link"
          style={{ cursor: 'pointer' }}
          title={item.title}
          role="button"
          tabIndex={0}
          aria-label={item.title || 'Open image preview'}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              _onClick(item);
            }
          }}
        >
          <Card
            hoverable
            className="memori-media-item--card memori-media-item--image"
            cover={renderMediaContent(item)}
          />
        </div>
      );
    }
    return (
      <Card
        hoverable
        className="memori-media-item--card memori-media-item--image"
        cover={renderMediaContent(item)}
      />
    );
  }

  // Video, audio, 3D, and other types: open in new tab (never modal)
  switch (item.mimeType) {
    case 'video/mp4':
    case 'video/quicktime':
    case 'video/avi':
    case 'video/mpeg':
      return (
        <a
          className="memori-media-item--link"
          href={resourceUrl || '#'}
          target="_blank"
          rel="noopener noreferrer"
          title={item.title}
        >
          {renderMediaContent(item)}
        </a>
      );

    // Audio and 3D models: open URL in new tab when available
    case 'audio/mpeg3':
    case 'audio/wav':
    case 'audio/mpeg':
    case 'model/gltf-binary':
      if (resourceUrl) {
        return (
          <a
            className="memori-media-item--link"
            href={resourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={item.title}
          >
            {renderMediaContent(item)}
          </a>
        );
      }
      return renderMediaContent(item);

    // All other files: open URL in new tab (never modal)
    default:
      return (
        <a
          className="memori-media-item--link"
          href={resourceUrl || '#'}
          target="_blank"
          rel="noopener noreferrer"
          title={item.title}
        >
          {renderMediaContent(item)}
        </a>
      );
  }
});

// RenderSnippetItem: Renders a single code snippet (opens in new tab via href)
export const RenderSnippetItem = memo(function RenderSnippetItem({
  item,
  onClick: _onClick, // kept for API compatibility; links open in new tab, not modal
  sessionID,
  tenantID,
  baseURL,
  apiURL,
}: RenderSnippetItemProps): React.ReactElement {
  void _onClick;
  const resourceUrl = getResourceUrl({
    resourceURI: item.url,
    sessionID,
    tenantID,
    baseURL,
    apiURL,
  });
  const hasUrl = !!(resourceUrl && resourceUrl !== '#');

  // Count lines, chars, determine "short" snippet
  const lineCount = countLines(item.content);
  const contentLength = item.content?.length ?? 0;
  const isShortSnippet = lineCount <= 5 && contentLength <= 200;
  const lineText = lineCount === 1 ? '1 riga' : `${lineCount} righe`;

  if (isShortSnippet) {
    return (
      <div className="memori-media-item--snippet-direct">
        <Card className="memori-media-item--card memori-media-item--snippet">
          <div className="memori-media-item--snippet-body">
            <div className="memori-media-item--snippet-title">{item.title}</div>
            <div className="memori-media-item--snippet-preview">
              <Snippet showCopyButton preview={false} medium={item} />
            </div>
            <div className="memori-media-item--snippet-header">
              <span className="memori-media-item--snippet-meta">
                {lineText}
              </span>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // Long snippet: open in new tab (resource URL or blob URL from content)
  const snippetHref = hasUrl
    ? resourceUrl
    : item.content
      ? (() => {
          const blob = new Blob([item.content], {
            type: item.mimeType || 'text/plain',
          });
          return URL.createObjectURL(blob);
        })()
      : '#';

  return (
    <div
      onClick={() => {
        if (item.mediumID && _onClick) {
          _onClick(item);
        }
      }}
      style={{ cursor: 'pointer' }}
      role="button"
      tabIndex={0}
      aria-label={item.title || 'Open snippet preview'}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (item.mediumID && _onClick) {
            _onClick(item);
          }
        }
      }}
      className="memori-media-item--link"
      title={item.title}
    >
      <Card
        hoverable
        className="memori-media-item--card memori-media-item--snippet"
      >
        <div className="memori-media-item--snippet-body">
          <div className="memori-media-item--snippet-title">{item.title}</div>
          <div className="memori-media-item--snippet-preview">
            <Snippet showCopyButton={false} preview medium={item} />
          </div>
          <div className="memori-media-item--snippet-header">
            <span className="memori-media-item--snippet-meta">{lineText}</span>
          </div>
        </div>
      </Card>
    </div>
  );
});

// Main MediaItemWidget component: renders all media, overlays, and preview modals
const MediaItemWidget: React.FC<Props> = ({
  items,
  sessionID,
  tenantID,
  translateTo,
  baseURL,
  apiURL,
  customMediaRenderer,
  onProposalConfirm,
  proposalsPending = true,
  proposalsExpired = false,
  proposalStatuses,
  fromUser = false,
  descriptionOneLine = false,
  onLinkPreviewInfo,
}) => {
  // Internal tracked media set (may be translated versions)
  const [media, setMedia] = useState(items);
  // Modal state (holds currently open medium)
  const [openModalMedium, setOpenModalMedium] = useState<Medium | undefined>();

  // Update component-local media when prop changes (reset modal to current items)
  useEffect(() => {
    setMedia(items);
  }, [items]);

  // Optional: Translate all media captions/titles if translateTo provided
  const translateMediaCaptions = useCallback(async () => {
    if (!translateTo) return;
    const translated = await Promise.all(
      (items ?? []).map(async m => {
        if (!m.title) return m;
        try {
          const t = await getTranslation(m.title, translateTo);
          return { ...m, title: t.text ?? m.title };
        } catch (e) {
          console.error(e);
          return m;
        }
      })
    );
    setMedia(translated);
  }, [translateTo, items]);

  useEffect(() => {
    if (translateTo) translateMediaCaptions();
  }, [translateTo, translateMediaCaptions]);

  // Instruction proposals get their card, unless the host renders them itself
  const rendersProposalsItself = useMemo(
    () => !!customMediaRenderer?.(INSTRUCTION_PROPOSAL_MIME_TYPE),
    [customMediaRenderer]
  );
  const isInstructionProposal = useCallback(
    (m: MediaItem) =>
      m.mimeType === INSTRUCTION_PROPOSAL_MIME_TYPE && !rendersProposalsItself,
    [rendersProposalsItself]
  );

  // Derive top-level "display" lists:
  // 1. All non-code, non-executable media sorted by timestamp (displayed as document, images, video, etc)
  const nonCodeDisplayMedia = useMemo(
    () =>
      media
        .filter(
          m =>
            !m.properties?.executable &&
            !CODE_MIME_TYPES.includes(m.mimeType) &&
            !isInstructionProposal(m)
        )
        .sort((a, b) => {
          const at = a.creationTimestamp ?? 0;
          const bt = b.creationTimestamp ?? 0;
          return at > bt ? 1 : at < bt ? -1 : 0;
        }),
    [media, isInstructionProposal]
  );

  // 2. Only code snippets (unless marked as executable)
  const codeSnippets = useMemo(
    () =>
      media.filter(
        m => !m.properties?.executable && CODE_MIME_TYPES.includes(m.mimeType)
      ),
    [media]
  );

  // 3. Only instruction proposals with a card to confirm them, the others are confirmed in chat
  const instructionProposals = useMemo(
    () =>
      media.filter(
        m => isInstructionProposal(m) && hasInstructionProposalCard(m)
      ),
    [media, isInstructionProposal]
  );

  // 4. Only CSS code marked as executable (to inject as <style>)
  const cssExecutableCode = useMemo(
    () =>
      media.filter(
        m => m.mimeType === 'text/css' && !!m.properties?.executable
      ),
    [media]
  );

  // Tile count drives Claude-like row/column grid for images AND documents.
  // (Previously only imageCount was used, so file cards stayed in a flex column.)
  const tileCount = nonCodeDisplayMedia.length;

  // Media "card open"/preview modal: pass the clicked item so the correct one opens
  // (avoids wrong image when multiple items share the same mediumID)
  const handleMediaItemClick = useCallback((item: MediaItem) => {
    setOpenModalMedium(item);
  }, []);

  // Modal for code snippets
  const handleSnippetClick = useCallback((item: Medium & { type?: string }) => {
    setOpenModalMedium(item);
  }, []);

  // Simple close modal action callback
  const handleCloseModal = useCallback(() => {
    setOpenModalMedium(undefined);
  }, []);

  // Navigate to another media in modal (by mediumID) — used by modal carousel/nav
  const handleModalNavigate = useCallback(
    (mediumID: string) => {
      setOpenModalMedium(media.find(m => m.mediumID === mediumID));
    },
    [media]
  );

  // Render transitions and the main grid layouts for media
  return (
    <div className="memori-media-items">
      {/* Main media grid: non-code media (images, files, html, video, etc) */}
      {nonCodeDisplayMedia.length > 0 && (
        <div
          className={cx('memori-media-items--grid memori-chat-scroll-item', {
            'memori-media-items--user': fromUser,
            'memori-media-items--agent': !fromUser,
            'memori-media-items--single': tileCount === 1,
            'memori-media-items--few': tileCount >= 2 && tileCount <= 4,
            'memori-media-items--many': tileCount >= 5,
          })}
        >
          {nonCodeDisplayMedia.map((item, index) => (
            <div
              key={`media-${index}-${item.mediumID ?? item.url ?? 'n'}`}
              className="memori-media-item"
            >
              <RenderMediaItem
                isChild
                sessionID={sessionID}
                tenantID={tenantID}
                baseURL={baseURL}
                apiURL={apiURL}
                onClick={handleMediaItemClick}
                item={{
                  ...item,
                  title: item.title,
                  url: item.url,
                  content: item.content,
                  type: 'document',
                }}
                customMediaRenderer={customMediaRenderer}
                descriptionOneLine={descriptionOneLine}
                onLinkPreviewInfo={onLinkPreviewInfo}
              />
            </div>
          ))}
        </div>
      )}

      {/* Grid of pure code snippets, shown as cards or compact snippets */}
      {codeSnippets.length > 0 && (
        <div
          className={cx('memori-media-items--grid memori-chat-scroll-item', {
            'memori-media-items--user': fromUser,
            'memori-media-items--agent': !fromUser,
          })}
        >
          {codeSnippets.map((item, index) => (
            <div
              key={`snippet-${index}-${item.mediumID ?? item.url ?? 'n'}`}
              className="memori-media-item"
            >
              <RenderSnippetItem
                sessionID={sessionID}
                tenantID={tenantID}
                baseURL={baseURL}
                apiURL={apiURL}
                onClick={handleSnippetClick}
                item={{
                  ...item,
                  title: item.title,
                  url: item.url,
                  content: item.content,
                  type: 'document',
                }}
              />
            </div>
          ))}
        </div>
      )}

      {/* Instruction proposals: one card each, with confirm buttons when onProposalConfirm is set */}
      {instructionProposals.length > 0 && (
        <div
          className={cx('memori-media-items--grid memori-chat-scroll-item', {
            'memori-media-items--user': fromUser,
            'memori-media-items--agent': !fromUser,
          })}
        >
          {instructionProposals.map(item => (
            <div key={item.mediumID} className="memori-media-item">
              <InstructionProposalCard
                medium={item}
                onConfirm={onProposalConfirm}
                proposalsPending={proposalsPending}
                expired={proposalsExpired}
                defaultStatus={proposalStatuses?.[item.mediumID]}
              />
            </div>
          ))}
        </div>
      )}

      {/* CSS executables: Inject as <style> (only shared to DOM, not shown visually) */}
      {cssExecutableCode.map(m => (
        <style
          key={m.mediumID}
          dangerouslySetInnerHTML={{ __html: m.content || '' }}
        />
      ))}

      {/* Modal preview: shows when openModalMedium set */}
      {openModalMedium && (
        <MediaPreviewModal
          medium={openModalMedium}
          onClose={handleCloseModal}
          sessionID={sessionID}
          tenantID={tenantID}
          baseURL={baseURL}
          apiURL={apiURL}
          customMediaRenderer={customMediaRenderer}
          descriptionOneLine={descriptionOneLine}
          onLinkPreviewInfo={onLinkPreviewInfo}
          onMediumClick={handleModalNavigate}
        />
      )}
    </div>
  );
};

export default memo(MediaItemWidget);
