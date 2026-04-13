interface TurnCounterProps {
  current: number;
  max: number;
}

export function TurnCounter({ current, max }: TurnCounterProps): React.ReactElement {
  return (
    <span className="text-xs font-medium text-gray-400">
      Turn {current}/{max}
    </span>
  );
}
