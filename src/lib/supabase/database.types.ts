/**
 * Database types for the Supabase client.
 *
 * Hand-written to match supabase/migrations. When the Supabase CLI is set up,
 * regenerate with:
 *   npx supabase gen types typescript --project-id exlfjaskesygehiiosbo > src/lib/supabase/database.types.ts
 */

export type AiFeature = "topic_suggestions" | "topic_review" | "brief_draft" | "brief_check" | "brief_cite";

export type CitationStyle = "apa" | "harvard" | "ieee";

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          avatar_url: string | null;
          terms_accepted_at: string | null;
          onboarded_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string;
          avatar_url?: string | null;
          terms_accepted_at?: string | null;
          onboarded_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          full_name?: string;
          avatar_url?: string | null;
          onboarded_at?: string | null;
        };
        Relationships: [];
      };
      institutions: {
        Row: {
          id: string;
          name: string;
          short_name: string | null;
          ownership: Database["public"]["Enums"]["institution_ownership"];
          state: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          short_name?: string | null;
          ownership: Database["public"]["Enums"]["institution_ownership"];
          state: string;
          created_at?: string;
        };
        Update: {
          name?: string;
          short_name?: string | null;
          ownership?: Database["public"]["Enums"]["institution_ownership"];
          state?: string;
        };
        Relationships: [];
      };
      academic_profiles: {
        Row: {
          user_id: string;
          institution_id: string | null;
          institution_other: string | null;
          faculty: string;
          department: string;
          programme: string;
          discipline_area: string;
          level: number;
          academic_session: string;
          project_stage: Database["public"]["Enums"]["project_stage"];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          institution_id?: string | null;
          institution_other?: string | null;
          faculty: string;
          department: string;
          programme: string;
          discipline_area: string;
          level: number;
          academic_session: string;
          project_stage: Database["public"]["Enums"]["project_stage"];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          institution_id?: string | null;
          institution_other?: string | null;
          faculty?: string;
          department?: string;
          programme?: string;
          discipline_area?: string;
          level?: number;
          academic_session?: string;
          project_stage?: Database["public"]["Enums"]["project_stage"];
        };
        Relationships: [
          {
            foreignKeyName: "academic_profiles_institution_id_fkey";
            columns: ["institution_id"];
            isOneToOne: false;
            referencedRelation: "institutions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "academic_profiles_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      projects: {
        Row: {
          id: string;
          owner_id: string;
          title: string | null;
          topic_status: Database["public"]["Enums"]["topic_status"];
          chosen_idea_id: string | null;
          approved_at: string | null;
          archived_at: string | null;
          citation_style: CitationStyle;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          owner_id: string;
        };
        Update: {
          title?: string | null;
          topic_status?: Database["public"]["Enums"]["topic_status"];
          chosen_idea_id?: string | null;
          approved_at?: string | null;
          archived_at?: string | null;
          citation_style?: CitationStyle;
        };
        Relationships: [
          {
            foreignKeyName: "projects_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "projects_chosen_idea_id_fkey";
            columns: ["chosen_idea_id"];
            isOneToOne: false;
            referencedRelation: "topic_ideas";
            referencedColumns: ["id"];
          },
        ];
      };
      topic_ideas: {
        Row: {
          id: string;
          project_id: string;
          owner_id: string;
          origin: "ai" | "student";
          title: string;
          details: Json;
          assessment: Json | null;
          interests: string | null;
          shortlisted: boolean;
          model: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          owner_id: string;
          origin: "ai" | "student";
          title: string;
          details?: Json;
          assessment?: Json | null;
          interests?: string | null;
          shortlisted?: boolean;
          model?: string | null;
          created_at?: string;
        };
        Update: {
          shortlisted?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "topic_ideas_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      project_briefs: {
        Row: {
          project_id: string;
          owner_id: string;
          background: string;
          problem_statement: string;
          aim: string;
          significance: string;
          scope: string;
          method_design: string;
          method_population: string;
          method_data_collection: string;
          method_analysis: string;
          method_tools: string;
          objectives: Json;
          research_questions: Json;
          hypotheses: Json;
          status: Database["public"]["Enums"]["brief_status"];
          edited_at: string;
          ai_drafted_at: string | null;
          ai_model: string | null;
          check_result: Json | null;
          checked_at: string | null;
          confirmed_at: string | null;
          approved_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          project_id: string;
          owner_id: string;
          background?: string;
          problem_statement?: string;
          aim?: string;
          significance?: string;
          scope?: string;
          method_design?: string;
          method_population?: string;
          method_data_collection?: string;
          method_analysis?: string;
          method_tools?: string;
          objectives?: Json;
          research_questions?: Json;
          hypotheses?: Json;
          edited_at?: string;
          ai_drafted_at?: string | null;
          ai_model?: string | null;
        };
        Update: {
          background?: string;
          problem_statement?: string;
          aim?: string;
          significance?: string;
          scope?: string;
          method_design?: string;
          method_population?: string;
          method_data_collection?: string;
          method_analysis?: string;
          method_tools?: string;
          objectives?: Json;
          research_questions?: Json;
          hypotheses?: Json;
          status?: Database["public"]["Enums"]["brief_status"];
          edited_at?: string;
          ai_drafted_at?: string | null;
          ai_model?: string | null;
          check_result?: Json | null;
          checked_at?: string | null;
          confirmed_at?: string | null;
          approved_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "project_briefs_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: true;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      sources: {
        Row: {
          id: string;
          project_id: string;
          owner_id: string;
          cite_key: string;
          title: string;
          authors: Json;
          year: number | null;
          container: string | null;
          publisher: string | null;
          volume: string | null;
          issue: string | null;
          pages: string | null;
          doi: string | null;
          url: string | null;
          work_type: string | null;
          abstract: string | null;
          registry: "openalex" | "crossref";
          registry_id: string | null;
          added_by: "search" | "student";
          checked_at: string | null;
          created_at: string;
        };
        Insert: {
          project_id: string;
          owner_id: string;
          cite_key: string;
          title: string;
          authors?: Json;
          year?: number | null;
          container?: string | null;
          publisher?: string | null;
          volume?: string | null;
          issue?: string | null;
          pages?: string | null;
          doi?: string | null;
          url?: string | null;
          work_type?: string | null;
          abstract?: string | null;
          registry: "openalex" | "crossref";
          registry_id?: string | null;
          added_by: "search" | "student";
        };
        Update: {
          checked_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "sources_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      supervisor_feedback: {
        Row: {
          id: string;
          project_id: string;
          owner_id: string;
          topic_title: string;
          decision: Database["public"]["Enums"]["supervisor_decision"];
          comments: string | null;
          subject: "topic" | "brief";
          created_at: string;
        };
        Insert: {
          project_id: string;
          owner_id: string;
          topic_title: string;
          decision: Database["public"]["Enums"]["supervisor_decision"];
          comments?: string | null;
          subject?: "topic" | "brief";
        };
        Update: { [_ in never]: never };
        Relationships: [
          {
            foreignKeyName: "supervisor_feedback_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_requests: {
        Row: {
          id: number;
          user_id: string;
          feature: AiFeature;
          model: string | null;
          succeeded: boolean;
          input_tokens: number | null;
          output_tokens: number | null;
          created_at: string;
        };
        Insert: {
          user_id: string;
          feature: AiFeature;
          model?: string | null;
          succeeded: boolean;
          input_tokens?: number | null;
          output_tokens?: number | null;
        };
        Update: { [_ in never]: never };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: {
      institution_ownership: "federal" | "state" | "private";
      project_stage: "no_topic" | "has_topic" | "topic_approved" | "in_progress";
      topic_status: "exploring" | "chosen" | "approved";
      supervisor_decision: "approved" | "approved_with_changes" | "changes_requested" | "rejected";
      brief_status: "draft" | "ready" | "approved";
    };
    CompositeTypes: { [_ in never]: never };
  };
};
