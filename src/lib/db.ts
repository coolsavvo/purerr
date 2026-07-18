import { supabase, isSupabaseConfigured } from "./supabase";
import type { Database } from "./database.types";

// ═══════════════════════════════════════════════════════════
// TYPE ALIASES
// ═══════════════════════════════════════════════════════════
type Profile = Database["public"]["Tables"]["profiles"]["Row"];
type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"];
type TradeRow = Database["public"]["Tables"]["trades"]["Row"];
type TradeInsert = Database["public"]["Tables"]["trades"]["Insert"];
type TradeUpdate = Database["public"]["Tables"]["trades"]["Update"];

// ═══════════════════════════════════════════════════════════
// AUTH FUNCTIONS
// ═══════════════════════════════════════════════════════════

export async function signUp(email: string, password: string, name: string) {
  if (!isSupabaseConfigured) {
    return { data: null, error: { message: "Supabase not configured" } };
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name },
    },
  });

  if (error) return { data: null, error };

  // Create profile row if signup succeeded and user was created
  if (data.user) {
    const { error: profileError } = await supabase.from("profiles").insert({
      id: data.user.id,
      name,
      email,
    });

    if (profileError) {
      console.error("[PureRR] Failed to create profile:", profileError);
    }
  }

  return { data, error: null };
}

export async function signIn(email: string, password: string) {
  if (!isSupabaseConfigured) {
    return { data: null, error: { message: "Supabase not configured" } };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  return { data, error };
}

export async function signInWithGoogle() {
  if (!isSupabaseConfigured) {
    return { data: null, error: { message: "Supabase not configured" } };
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: window.location.origin,
    },
  });

  return { data, error };
}

export async function signOut() {
  if (!isSupabaseConfigured) return;
  await supabase.auth.signOut();
}

export async function getSession() {
  if (!isSupabaseConfigured) return null;

  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

export function onAuthStateChange(callback: (session: any) => void) {
  if (!isSupabaseConfigured) {
    return { data: { subscription: { unsubscribe: () => {} } } };
  }

  return supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
}

// ═══════════════════════════════════════════════════════════
// PROFILE FUNCTIONS
// ═══════════════════════════════════════════════════════════

export async function getProfile(userId: string): Promise<Profile | null> {
  if (!isSupabaseConfigured) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) {
    console.error("[PureRR] Failed to fetch profile:", error);
    return null;
  }

  return data;
}

export async function updateProfile(userId: string, updates: ProfileUpdate) {
  if (!isSupabaseConfigured) return { error: null };

  const { error } = await supabase
    .from("profiles")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", userId);

  if (error) {
    console.error("[PureRR] Failed to update profile:", error);
  }

  return { error };
}

// ═══════════════════════════════════════════════════════════
// TRADE FUNCTIONS
// ═══════════════════════════════════════════════════════════

export async function getTrades(userId: string): Promise<TradeRow[]> {
  if (!isSupabaseConfigured) return [];

  const { data, error } = await supabase
    .from("trades")
    .select("*")
    .eq("user_id", userId)
    .order("timestamp", { ascending: false });

  if (error) {
    console.error("[PureRR] Failed to fetch trades:", error);
    return [];
  }

  return data || [];
}

export async function insertTrade(trade: TradeInsert): Promise<{ data: TradeRow | null; error: any }> {
  if (!isSupabaseConfigured) {
    return { data: null, error: { message: "Supabase not configured" } };
  }

  const { data, error } = await supabase
    .from("trades")
    .insert(trade)
    .select()
    .single();

  if (error) {
    console.error("[PureRR] Failed to insert trade:", error);
  }

  return { data, error };
}

export async function updateTrade(tradeId: string, updates: TradeUpdate) {
  if (!isSupabaseConfigured) return { error: null };

  const { error } = await supabase
    .from("trades")
    .update(updates)
    .eq("id", tradeId);

  if (error) {
    console.error("[PureRR] Failed to update trade:", error);
  }

  return { error };
}

export async function deleteTrade(tradeId: string) {
  if (!isSupabaseConfigured) return { error: null };

  const { error } = await supabase
    .from("trades")
    .delete()
    .eq("id", tradeId);

  if (error) {
    console.error("[PureRR] Failed to delete trade:", error);
  }

  return { error };
}
