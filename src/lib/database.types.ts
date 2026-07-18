// ═══════════════════════════════════════════════════════════
// SUPABASE DATABASE TYPES
// ═══════════════════════════════════════════════════════════
//
// After creating your tables in Supabase, regenerate with:
//   npx supabase gen types typescript --project-id YOUR_ID > src/lib/database.types.ts
//
// These manual types match the schema.sql provided.
// ═══════════════════════════════════════════════════════════

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string;
          email: string;
          experience: string;
          trading_style: string;
          account_size: number;
          risk_per_trade: number;
          max_daily_loss: number;
          max_trades_per_day: number;
          max_consecutive_losses: number;
          approved_sessions: string[];
          approved_hours_start: string;
          approved_hours_end: string;
          min_rr: number;
          is_pro: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name?: string;
          email?: string;
          experience?: string;
          trading_style?: string;
          account_size?: number;
          risk_per_trade?: number;
          max_daily_loss?: number;
          max_trades_per_day?: number;
          max_consecutive_losses?: number;
          approved_sessions?: string[];
          approved_hours_start?: string;
          approved_hours_end?: string;
          min_rr?: number;
          is_pro?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string;
          experience?: string;
          trading_style?: string;
          account_size?: number;
          risk_per_trade?: number;
          max_daily_loss?: number;
          max_trades_per_day?: number;
          max_consecutive_losses?: number;
          approved_sessions?: string[];
          approved_hours_start?: string;
          approved_hours_end?: string;
          min_rr?: number;
          is_pro?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey";
            columns: ["id"];
            isOneToOne: true;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      trades: {
        Row: {
          id: string;
          user_id: string;
          timestamp: string;
          instrument: string;
          direction: string;
          entry: number;
          stop: number;
          target: number;
          exit_price: number | null;
          result: string | null;
          rr: number;
          risk_amount: number;
          reward_amount: number;
          pips: number;
          tags: string[];
          timeframe: string;
          session: string;
          rules_followed: boolean;
          stop_moved: boolean;
          early_exit: boolean;
          revenge_trade: boolean;
          fomo_trade: boolean;
          emotion: string;
          conviction: number;
          notes: string;
          is_backtest: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          timestamp?: string;
          instrument: string;
          direction: string;
          entry: number;
          stop: number;
          target: number;
          exit_price?: number | null;
          result?: string | null;
          rr: number;
          risk_amount: number;
          reward_amount: number;
          pips: number;
          tags?: string[];
          timeframe?: string;
          session?: string;
          rules_followed?: boolean;
          stop_moved?: boolean;
          early_exit?: boolean;
          revenge_trade?: boolean;
          fomo_trade?: boolean;
          emotion?: string;
          conviction?: number;
          notes?: string;
          is_backtest?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          timestamp?: string;
          instrument?: string;
          direction?: string;
          entry?: number;
          stop?: number;
          target?: number;
          exit_price?: number | null;
          result?: string | null;
          rr?: number;
          risk_amount?: number;
          reward_amount?: number;
          pips?: number;
          tags?: string[];
          timeframe?: string;
          session?: string;
          rules_followed?: boolean;
          stop_moved?: boolean;
          early_exit?: boolean;
          revenge_trade?: boolean;
          fomo_trade?: boolean;
          emotion?: string;
          conviction?: number;
          notes?: string;
          is_backtest?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "trades_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
