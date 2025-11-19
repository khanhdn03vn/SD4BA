import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  RotateCcw,
  Gauge,
  X,
} from 'lucide-react';
import { Button } from '../ui/button';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

interface SimulationControlPanelProps {
  isPlaying: boolean;
  currentStep: number;
  totalSteps: number;
  speed: number;
  onPlay: () => void;
  onPause: () => void;
  onStepForward: () => void;
  onStepBackward: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  onClose: () => void;
  currentStepName?: string;
}

export function SimulationControlPanel({
  isPlaying,
  currentStep,
  totalSteps,
  speed,
  onPlay,
  onPause,
  onStepForward,
  onStepBackward,
  onReset,
  onSpeedChange,
  onClose,
  currentStepName,
}: SimulationControlPanelProps) {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
      <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border-2 border-orange-200 p-4 min-w-[600px]">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-500 rounded-lg">
              <Play className="size-5 text-white" />
            </div>
            <div>
              <h3 className="text-gray-900">
                Chế độ mô phỏng
              </h3>
              <p className="text-sm text-gray-500">
                {currentStepName || 'Sẵn sàng để bắt đầu'}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="hover:bg-orange-50 hover:text-orange-600"
          >
            <X className="size-5" />
          </Button>
        </div>

        {/* Progress */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Tiến độ</span>
            <span className="text-sm text-orange-600">
              Bước {currentStep} / {totalSteps}
            </span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-orange-400 to-orange-600 transition-all duration-300 ease-out"
              style={{ width: `${totalSteps > 0 ? (currentStep / totalSteps) * 100 : 0}%` }}
            />
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          {/* Reset */}
          <Button
            variant="outline"
            size="icon"
            onClick={onReset}
            className="hover:bg-orange-50 hover:border-orange-300 hover:text-orange-600"
            title="Bắt đầu lại"
          >
            <RotateCcw className="size-5" />
          </Button>

          {/* Step Backward */}
          <Button
            variant="outline"
            size="icon"
            onClick={onStepBackward}
            disabled={currentStep <= 1}
            className="hover:bg-orange-50 hover:border-orange-300 hover:text-orange-600 disabled:opacity-50"
            title="Bước trước"
          >
            <SkipBack className="size-5" />
          </Button>

          {/* Play/Pause */}
          <Button
            onClick={isPlaying ? onPause : onPlay}
            disabled={totalSteps === 0 || currentStep >= totalSteps}
            className="bg-orange-500 hover:bg-orange-600 shadow-lg px-8"
            size="lg"
          >
            {isPlaying ? (
              <>
                <Pause className="size-5 mr-2" />
                Tạm dừng
              </>
            ) : (
              <>
                <Play className="size-5 mr-2" />
                {currentStep === 0 ? 'Bắt đầu' : 'Tiếp tục'}
              </>
            )}
          </Button>

          {/* Step Forward */}
          <Button
            variant="outline"
            size="icon"
            onClick={onStepForward}
            disabled={currentStep >= totalSteps}
            className="hover:bg-orange-50 hover:border-orange-300 hover:text-orange-600 disabled:opacity-50"
            title="Bước tiếp theo"
          >
            <SkipForward className="size-5" />
          </Button>

          {/* Divider */}
          <div className="h-10 w-px bg-gray-300 mx-2" />

          {/* Speed Control */}
          <div className="flex items-center gap-2">
            <Gauge className="size-5 text-gray-600" />
            <Select
              value={speed.toString()}
              onValueChange={(value) => onSpeedChange(parseFloat(value))}
            >
              <SelectTrigger className="w-[100px] border-gray-300 hover:border-orange-300">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0.5">0.5x</SelectItem>
                <SelectItem value="1">1x</SelectItem>
                <SelectItem value="1.5">1.5x</SelectItem>
                <SelectItem value="2">2x</SelectItem>
                <SelectItem value="3">3x</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Help Text */}
        <div className="mt-3 pt-3 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            💡 Mẹo: Sử dụng phím <kbd className="px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs">Space</kbd> để play/pause, 
            <kbd className="px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs ml-1">←</kbd>
            <kbd className="px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs">→</kbd> để di chuyển
          </p>
        </div>
      </div>
    </div>
  );
}
