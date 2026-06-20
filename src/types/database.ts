export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          display_name: string | null
          avatar_url: string | null
          stripe_customer_id: string | null
          subscription_tier: 'free' | 'pro' | 'unlimited'
          entry_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          display_name?: string | null
          avatar_url?: string | null
          stripe_customer_id?: string | null
          subscription_tier?: 'free' | 'pro' | 'unlimited'
          entry_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          display_name?: string | null
          avatar_url?: string | null
          stripe_customer_id?: string | null
          subscription_tier?: 'free' | 'pro' | 'unlimited'
          entry_count?: number
          updated_at?: string
        }
        Relationships: []
      }
      journals: {
        Row: {
          id: string
          owner_id: string
          title: string
          cover_color: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          owner_id: string
          title?: string
          cover_color?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          title?: string
          cover_color?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'journals_owner_id_fkey'
            columns: ['owner_id']
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          }
        ]
      }
      journal_entries: {
        Row: {
          id: string
          journal_id: string
          user_id: string
          date: string
          title: string | null
          template_id: string | null
          elements_json: Json
          mood: string | null
          tags: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          journal_id: string
          user_id: string
          date?: string
          title?: string | null
          template_id?: string | null
          elements_json?: Json
          mood?: string | null
          tags?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          date?: string
          title?: string | null
          template_id?: string | null
          elements_json?: Json
          mood?: string | null
          tags?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'journal_entries_journal_id_fkey'
            columns: ['journal_id']
            referencedRelation: 'journals'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'journal_entries_user_id_fkey'
            columns: ['user_id']
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          }
        ]
      }
      templates: {
        Row: {
          id: string
          name: string
          description: string | null
          layout_json: Json
          thumbnail_url: string | null
          is_system: boolean
          created_by: string | null
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          layout_json: Json
          thumbnail_url?: string | null
          is_system?: boolean
          created_by?: string | null
          sort_order?: number
          created_at?: string
        }
        Update: {
          name?: string
          description?: string | null
          layout_json?: Json
          thumbnail_url?: string | null
          sort_order?: number
        }
        Relationships: []
      }
      sticker_packs: {
        Row: {
          id: string
          name: string
          description: string | null
          thumbnail_url: string | null
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          thumbnail_url?: string | null
          sort_order?: number
          created_at?: string
        }
        Update: {
          sort_order?: number
        }
        Relationships: []
      }
      stickers: {
        Row: {
          id: string
          pack_id: string
          name: string
          storage_path: string | null
          url: string
          tags: string[]
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          pack_id: string
          name: string
          storage_path?: string | null
          url: string
          tags?: string[]
          sort_order?: number
          created_at?: string
        }
        Update: {
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: 'stickers_pack_id_fkey'
            columns: ['pack_id']
            referencedRelation: 'sticker_packs'
            referencedColumns: ['id']
          }
        ]
      }
      user_stickers: {
        Row: {
          id: string
          user_id: string
          name: string
          storage_path: string
          url: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name?: string
          storage_path: string
          url: string
          created_at?: string
        }
        Update: {
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: 'user_stickers_user_id_fkey'
            columns: ['user_id']
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          }
        ]
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
