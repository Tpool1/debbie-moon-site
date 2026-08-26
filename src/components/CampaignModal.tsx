"use client";

import Modal from "./Modal";
import WorkGallery, { type GalleryMeta, type GalleryPiece } from "./WorkGallery";

/**
 * The Bad Molecules campaign used to occupy a section of the home page. It now
 * opens from its Selected Work card on About.
 */
export default function CampaignModal({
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
    <Modal
      label={label}
      title="Bad Molecules campaign"
      className={className}
    >
      <WorkGallery meta={meta} pieces={pieces} />
    </Modal>
  );
}
