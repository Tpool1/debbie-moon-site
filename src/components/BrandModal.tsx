"use client";

import WorkGallery from "./WorkGallery";
import type { GalleryMeta, GalleryPiece } from "./WorkGallery";
import Modal from "./Modal";

/**
 * The NobleAI brand system, opening from its Work I've Led card on About the
 * same way the Bad Molecules campaign does.
 */
export default function BrandModal({
  label,
  meta,
  pieces,
  className = "",
}: {
  label: string;
  meta: GalleryMeta;
  pieces: readonly GalleryPiece[];
  className?: string;
}) {
  return (
    <Modal label={label} title="NobleAI brand system" className={className}>
      <WorkGallery meta={meta} pieces={pieces} />
    </Modal>
  );
}
