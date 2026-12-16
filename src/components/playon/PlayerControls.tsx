import {
  Maximize,
  Minimize,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  type LucideIcon,
} from "lucide-react";

type PlayerControlsProps = {
  isPlaying: boolean;
  playDisabled: boolean;
  onPlayPause: () => void;
  stepDisabled: boolean;
  onPrevious: () => void;
  onNext: () => void;
  isMuted: boolean;
  volume: number;
  onToggleMute: () => void;
  onVolumeChange: (value: number) => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
};

type ControlButtonProps = {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  disabled?: boolean;
  filled?: boolean;
};

function ControlButton({
  label,
  icon: Icon,
  onClick,
  disabled = false,
  filled = false,
}: ControlButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-9 shrink-0 place-items-center rounded-full text-foreground outline-hidden transition-colors hover:bg-foreground/15 focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
    >
      <Icon className={filled ? "size-[18px] fill-current" : "size-[18px]"} aria-hidden="true" />
    </button>
  );
}

export function PlayerControls({
  isPlaying,
  playDisabled,
  onPlayPause,
  stepDisabled,
  onPrevious,
  onNext,
  isMuted,
  volume,
  onToggleMute,
  onVolumeChange,
  isFullscreen,
  onToggleFullscreen,
}: PlayerControlsProps) {
  const shownVolume = isMuted ? 0 : volume;

  return (
    <div className="flex items-center gap-0.5 sm:gap-1">
      <ControlButton
        label="Previous channel"
        icon={SkipBack}
        onClick={onPrevious}
        disabled={stepDisabled}
        filled
      />
      <ControlButton
        label={isPlaying ? "Pause" : "Play"}
        icon={isPlaying ? Pause : Play}
        onClick={onPlayPause}
        disabled={playDisabled}
        filled
      />
      <ControlButton
        label="Next channel"
        icon={SkipForward}
        onClick={onNext}
        disabled={stepDisabled}
        filled
      />
      <span className="ml-1 flex min-w-0 items-center gap-1 sm:ml-2">
        <ControlButton
          label={shownVolume === 0 ? "Unmute" : "Mute"}
          icon={shownVolume === 0 ? VolumeX : Volume2}
          onClick={onToggleMute}
        />
        <input
          type="range"
          aria-label="Volume"
          min={0}
          max={1}
          step={0.05}
          value={shownVolume}
          onChange={(event) => onVolumeChange(Number(event.target.value))}
          className="h-1 w-16 cursor-pointer accent-primary sm:w-24"
        />
      </span>
      <span className="flex-1" />
      <ControlButton
        label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
        icon={isFullscreen ? Minimize : Maximize}
        onClick={onToggleFullscreen}
      />
    </div>
  );
}
