export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

// ---------------------------------------------------------------------------
// Enums / constantes
// ---------------------------------------------------------------------------
export type ProductStatus = "draft" | "active" | "archived";
export type DeviceType = "android" | "ios" | "unknown";

export type StepType =
  | "récolte"
  | "fermentation"
  | "séchage"
  | "transformation"
  | "contrôle qualité"
  | "conditionnement"
  | "transport"
  | "certification"
  | "autre";

export type ProductCategory =
  | "cacao"
  | "café"
  | "fruits"
  | "légumes"
  | "épices"
  | "autre";

// ---------------------------------------------------------------------------
// Tables
// ---------------------------------------------------------------------------
export interface Database {
  public: {
    Tables: {
      producers: {
        Row: {
          id: string;
          user_id: string | null;
          name: string;
          description: string | null;
          region: string;
          country: string;
          city: string | null;
          latitude: number | null;
          longitude: number | null;
          photo_url: string | null;
          contact_email: string | null;
          contact_phone: string | null;
          cooperative: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["producers"]["Row"], "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["producers"]["Insert"]>;
        Relationships: [];
      };

      products: {
        Row: {
          id: string;
          producer_id: string;
          name: string;
          category: ProductCategory;
          short_description: string | null;
          long_description: string | null;
          main_photo_url: string | null;
          region: string;
          country: string;
          status: ProductStatus;
          nfc_url: string | null;
          scan_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["products"]["Row"],
          "id" | "nfc_url" | "scan_count" | "created_at" | "updated_at"
        > & {
          id?: string;
          nfc_url?: string | null;
          scan_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["products"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "products_producer_id_fkey";
            columns: ["producer_id"];
            isOneToOne: false;
            referencedRelation: "producers";
            referencedColumns: ["id"];
          },
        ];
      };

      traceability_steps: {
        Row: {
          id: string;
          product_id: string;
          step_type: StepType;
          title: string;
          description: string;
          step_date: string;
          location_name: string | null;
          location_city: string | null;
          photos: string[];
          sort_order: number;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["traceability_steps"]["Row"], "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["traceability_steps"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "traceability_steps_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };

      scan_logs: {
        Row: {
          id: string;
          product_id: string;
          scanned_at: string;
          device_type: DeviceType | null;
          country_code: string | null;
          app_version: string | null;
        };
        Insert: Omit<Database["public"]["Tables"]["scan_logs"]["Row"], "id" | "scanned_at"> & {
          id?: string;
          scanned_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["scan_logs"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "scan_logs_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
    };

    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}

// ---------------------------------------------------------------------------
// Types pratiques (rows extraits)
// ---------------------------------------------------------------------------
export type Producer = Database["public"]["Tables"]["producers"]["Row"];
export type ProducerInsert = Database["public"]["Tables"]["producers"]["Insert"];
export type ProducerUpdate = Database["public"]["Tables"]["producers"]["Update"];

export type Product = Database["public"]["Tables"]["products"]["Row"];
export type ProductInsert = Database["public"]["Tables"]["products"]["Insert"];
export type ProductUpdate = Database["public"]["Tables"]["products"]["Update"];

export type TraceabilityStep = Database["public"]["Tables"]["traceability_steps"]["Row"];
export type TraceabilityStepInsert = Database["public"]["Tables"]["traceability_steps"]["Insert"];
export type TraceabilityStepUpdate = Database["public"]["Tables"]["traceability_steps"]["Update"];

export type ScanLog = Database["public"]["Tables"]["scan_logs"]["Row"];
export type ScanLogInsert = Database["public"]["Tables"]["scan_logs"]["Insert"];

// Produit avec producteur jointé (utilisé dans les vues liste et détail)
export type ProductWithProducer = Product & {
  producers: Pick<Producer, "id" | "name" | "region" | "city" | "photo_url"> | null;
};
