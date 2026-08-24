"use client";

import styles from "./financial-dashboard.module.css";
import { formatSubTypeLabel } from "@/lib/pivotChartData";

/**
 * @param {{
 *   subTypes: string[],
 *   selectedSubTypes: string[],
 *   onChange: (selected: string[]) => void,
 *   testId?: string,
 * }} props
 */
export default function SubTypeFilter({
  subTypes,
  selectedSubTypes,
  onChange,
  testId,
}) {
  if (subTypes.length <= 1) {
    return null;
  }

  const toggle = (subType) => {
    if (selectedSubTypes.includes(subType)) {
      onChange(selectedSubTypes.filter((value) => value !== subType));
    } else {
      onChange([...selectedSubTypes, subType]);
    }
  };

  return (
    <div className={styles.filterRow} data-testid={testId}>
      <span className={styles.filterLabel}>Sub-types:</span>
      <button
        type="button"
        className={styles.filterButton}
        onClick={() => onChange([...subTypes])}
      >
        All
      </button>
      <button
        type="button"
        className={styles.filterButton}
        onClick={() => onChange([])}
      >
        None
      </button>
      {subTypes.map((subType) => (
        <label key={subType || "__general__"} className={styles.filterOption}>
          <input
            type="checkbox"
            checked={selectedSubTypes.includes(subType)}
            onChange={() => toggle(subType)}
            aria-label={formatSubTypeLabel(subType)}
          />
          {formatSubTypeLabel(subType)}
        </label>
      ))}
    </div>
  );
}
