import { Text } from "@/components/ui/text";
import styles from "./sample-code.module.css";

const SIZE = 15;
const CORNER = 4;

/** A made-up pattern that looks like a ticket code. It isn't a real code and won't scan. */
function patternPath(seed: number) {
  let random = seed * 7919 + 17;
  let path = "";
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      random = (random * 1103515245 + 12345) % 2147483648;
      const left = x < CORNER;
      const right = x >= SIZE - CORNER;
      const top = y < CORNER;
      const bottom = y >= SIZE - CORNER;
      const inCorner = (top && (left || right)) || (bottom && left);
      const onCornerEdge = [0, CORNER - 1].includes(x % (SIZE - CORNER)) || [0, CORNER - 1].includes(y % (SIZE - CORNER));
      if (inCorner ? onCornerEdge : random / 2147483648 > 0.5) path += `M${x} ${y}h1v1h-1z`;
    }
  }
  return path;
}

export function SampleCode({ seed }: { seed: number }) {
  return (
    <figure className={styles.figure}>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="Sample ticket code" className={styles.code}>
        <path d={patternPath(seed)} />
      </svg>
      <figcaption>
        <Text strong>Sample code</Text>
        <Text secondary size="small">
          Not valid for travel
        </Text>
      </figcaption>
    </figure>
  );
}
