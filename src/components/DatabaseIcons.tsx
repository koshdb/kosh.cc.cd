import { serviceGlyph, type EngineId } from '../utils/databaseEngines';

interface DbIconProps {
  id: EngineId;
  className?: string;
}

/**
 * Vector emblems for supported connections. Uses `currentColor` for neutral highlights
 * so every mark remains crisp across Dark, OLED, Paper, and Daylight themes.
 */
export function DatabaseEngineIcon({ id, className = 'h-5 w-5' }: DbIconProps) {
  switch (id) {
    case 'postgresql':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M17.5 8.2C17.5 5.4 15.1 3.5 12 3.5C8.9 3.5 6.5 5.4 6.5 8.2C6.5 10.7 7.6 12.2 8.2 14.5C8.5 15.9 8.2 18.2 9.4 19.6C10.1 20.4 11.4 20.5 12 20.5C12.7 20.5 13.7 20 13.9 19C14.2 17.6 13.7 15.8 14.3 14.2C15 12.4 17.5 11.1 17.5 8.2Z"
            stroke="#5B7CFA"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path d="M9.6 8.6H9.7" stroke="currentColor" strokeWidth="2.1" strokeLinecap="square" />
          <path d="M14.4 8.6H14.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="square" />
          <path
            d="M12 12.5V16.8C12 17.8 13.2 18.2 13.8 17.3"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path d="M6.8 6.4L4.2 5.4L5.2 9.2" stroke="#5B7CFA" strokeWidth="1.5" />
          <path d="M17.2 6.4L19.8 5.4L18.8 9.2" stroke="#5B7CFA" strokeWidth="1.5" />
        </svg>
      );

    case 'mysql':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M4.5 15.5C6.2 9.8 10.6 5.2 15.8 4.8C17.2 4.7 18.4 5.5 19.6 6.8C18.2 7.2 17.4 8.1 17.6 9.4C15 9.2 12.8 10.5 11.8 13.1C11.1 14.9 11.6 16.6 12.8 17.8"
            stroke="#0EA5E9"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M12.2 5.9L10.8 3.6L13.6 4.9" stroke="currentColor" strokeWidth="1.4" />
          <path d="M4 19.2H20" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.4" />
          <circle cx="15.8" cy="7.2" r="0.9" fill="currentColor" />
        </svg>
      );

    case 'mariadb':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M4.2 14.8C6.5 8.4 11.3 5.2 16.5 5.4C18.3 5.5 19.5 6.8 19.8 8.2C16.8 8.4 14.8 10.2 14.0 13.6"
            stroke="#14B8A6"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path d="M4.5 18.2H19.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M7.2 15.5H16.8" stroke="#14B8A6" strokeWidth="1.4" />
          <circle cx="16.4" cy="7.2" r="0.9" fill="currentColor" />
        </svg>
      );

    case 'mongodb':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M12 3.2C14.9 6.6 16.5 9.9 16.5 13.2C16.5 16.4 14.6 18.6 12 20.1C9.4 18.6 7.5 16.4 7.5 13.2C7.5 9.9 9.1 6.6 12 3.2Z"
            stroke="#10B981"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M12 6.8V21.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M12 11.2L14.3 9.5" stroke="#10B981" strokeWidth="1.3" />
          <path d="M12 14.5L9.7 12.8" stroke="#10B981" strokeWidth="1.3" />
        </svg>
      );

    case 'rabbitmq':
    case 'jenkins':
    case 'kubernetes': {
      const { glyph, accentHex } = serviceGlyph(id);
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} stroke={accentHex} strokeWidth="1.8" strokeLinejoin="round">
          <path d={glyph} />
        </svg>
      );
    }
    case 's3':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} stroke="#65A30D" strokeWidth="1.7">
          <ellipse cx="12" cy="6" rx="8" ry="3" />
          <path d="M4 6l2 12c.7 3.5 11.3 3.5 12 0l2-12M5 12c2 3.5 12 3.5 14 0" />
        </svg>
      );
    case 'clickhouse':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="3" y="4.5" width="2.2" height="15" fill="#F59E0B" />
          <rect x="3" y="16.8" width="2.2" height="2.7" fill="#5B7CFA" />
          <rect x="7" y="4.5" width="2.2" height="15" fill="#F59E0B" />
          <rect x="11" y="4.5" width="2.2" height="15" fill="#F59E0B" />
          <rect x="15" y="4.5" width="2.2" height="15" fill="#F59E0B" />
          <rect x="19" y="9.2" width="2.2" height="5.6" fill="currentColor" />
        </svg>
      );

    case 'duckdb':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="11.5" cy="12" r="7.5" stroke="#EAB308" strokeWidth="1.7" />
          <circle cx="10.2" cy="11.5" r="2.2" fill="#EAB308" />
          <path d="M13.2 11.5H17.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'sqlite':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <ellipse cx="11" cy="6.2" rx="6.5" ry="2.4" stroke="#8B5CF6" strokeWidth="1.6" />
          <path
            d="M4.5 6.2V17.4C4.5 18.7 7.4 19.8 11 19.8C14.6 19.8 17.5 18.7 17.5 17.4V6.2"
            stroke="#8B5CF6"
            strokeWidth="1.6"
          />
          <path
            d="M4.5 11.8C4.5 13.1 7.4 14.2 11 14.2C14.6 14.2 17.5 13.1 17.5 11.8"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <path
            d="M15.2 19.8L20.5 7.2L17.4 10.1"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'valkey':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <polygon
            points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5"
            stroke="#3B82F6"
            strokeWidth="1.65"
            strokeLinejoin="miter"
          />
          <path
            d="M9 10L12 15.5L15 10"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          <circle cx="12" cy="7.5" r="1.1" fill="#3B82F6" />
        </svg>
      );

    case 'redis':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <polygon
            points="12,3.5 20.5,7.2 12,10.9 3.5,7.2"
            stroke="#EF4444"
            strokeWidth="1.55"
            strokeLinejoin="miter"
          />
          <path
            d="M3.5 12L12 15.7L20.5 12"
            stroke="#EF4444"
            strokeWidth="1.55"
            strokeLinejoin="miter"
          />
          <path
            d="M3.5 16.8L12 20.5L20.5 16.8"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinejoin="miter"
          />
          <circle cx="12" cy="7.2" r="1.15" fill="currentColor" />
        </svg>
      );

    case 'turso':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <polygon
            points="12,3.2 19.6,7.6 17.8,17.8 12,20.8 6.2,17.8 4.4,7.6"
            stroke="#14B8A6"
            strokeWidth="1.65"
            strokeLinejoin="miter"
          />
          <path d="M12 3.2V20.8" stroke="#14B8A6" strokeOpacity="0.45" strokeWidth="1.2" />
          <path d="M4.4 7.6L12 11.4L19.6 7.6" stroke="currentColor" strokeWidth="1.45" />
          <path d="M6.2 17.8L12 11.4L17.8 17.8" stroke="#14B8A6" strokeWidth="1.2" />
        </svg>
      );

    case 'mssql':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <ellipse cx="12" cy="6.2" rx="7" ry="2.5" stroke="#EF4444" strokeWidth="1.6" />
          <path
            d="M5 6.2V17.6C5 19 8.1 20.1 12 20.1C15.9 20.1 19 19 19 17.6V6.2"
            stroke="#EF4444"
            strokeWidth="1.6"
          />
          <path d="M9 10.6H15" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
          <path d="M9 14.2H15" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
        </svg>
      );
  }
}
