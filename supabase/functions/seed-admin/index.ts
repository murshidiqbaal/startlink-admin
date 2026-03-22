import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, serviceRoleKey);

  // 1. Create admin user
  const email = "admin@startlink.io";
  const password = "Admin123!";

  const { data: existingUsers } = await supabase.auth.admin.listUsers();
  let adminUserId = existingUsers?.users?.find(u => u.email === email)?.id;

  if (!adminUserId) {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: "StartLink Admin" },
    });
    if (error) return new Response(JSON.stringify({ error: error.message }), { status: 400, headers: corsHeaders });
    adminUserId = data.user.id;
  }

  // Get admin profile id
  const { data: adminProfile } = await supabase
    .from("profiles")
    .select("id")
    .eq("user_id", adminUserId)
    .maybeSingle();

  const adminProfileId = adminProfile?.id;

  // 2. Assign admin role
  const { data: existingRole } = await supabase
    .from("user_roles")
    .select("id")
    .eq("user_id", adminUserId)
    .eq("role", "admin")
    .maybeSingle();

  if (!existingRole) {
    await supabase.from("user_roles").insert({ user_id: adminUserId, role: "admin" });
  }

  // 3. Create sample users
  const sampleUsers = [
    { email: "priya.sharma@example.com", full_name: "Priya Sharma", role: "Innovator", bio: "Serial entrepreneur focused on edtech solutions in South Asia." },
    { email: "marcus.chen@example.com", full_name: "Marcus Chen", role: "Investor", bio: "Partner at Horizon Ventures, specializing in Series A deep-tech." },
    { email: "elena.ross@example.com", full_name: "Elena Ross", role: "Mentor", bio: "Former CTO at Stripe. 15 years in fintech infrastructure." },
    { email: "james.okafor@example.com", full_name: "James Okafor", role: "Innovator", bio: "Building sustainable logistics for last-mile delivery in Africa." },
    { email: "sarah.kim@example.com", full_name: "Sarah Kim", role: "Investor", bio: "Angel investor with 40+ portfolio companies in SaaS and AI." },
    { email: "alex.rivera@example.com", full_name: "Alex Rivera", role: "Mentor", bio: "Growth advisor. Scaled two companies from seed to $100M ARR." },
  ];

  const profileIds: string[] = [];

  for (const u of sampleUsers) {
    // Create auth user
    let userId: string;
    const existing = existingUsers?.users?.find(eu => eu.email === u.email);
    if (existing) {
      userId = existing.id;
    } else {
      const { data, error } = await supabase.auth.admin.createUser({
        email: u.email,
        password: "Test1234!",
        email_confirm: true,
        user_metadata: { full_name: u.full_name },
      });
      if (error) continue;
      userId = data.user.id;
    }

    // Update profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("user_id", userId)
      .maybeSingle();

    if (profile) {
      await supabase.from("profiles").update({ full_name: u.full_name, role: u.role, bio: u.bio }).eq("id", profile.id);
      profileIds.push(profile.id);
    }
  }

  // 4. Create trust scores for sample users
  for (const pid of profileIds) {
    const score = Math.floor(Math.random() * 40) + 55; // 55-94
    const { data: existing } = await supabase.from("user_trust_scores").select("id").eq("profile_id", pid).maybeSingle();
    if (!existing) {
      await supabase.from("user_trust_scores").insert({ profile_id: pid, trust_score: score });
    }
  }

  // 5. Create ideas
  const ideaData = [
    { title: "EduBridge", description: "AI-powered tutoring platform for rural students", problem_statement: "67% of rural students lack access to quality tutoring", solution: "On-device AI tutor that works offline with periodic sync", current_stage: "MVP", tags: ["edtech", "ai", "rural"], status: "Active" },
    { title: "GreenRoute", description: "Carbon-optimized logistics routing engine", problem_statement: "Last-mile delivery contributes 28% of urban emissions", solution: "ML-based route optimizer reducing emissions by 34%", current_stage: "Growth", tags: ["logistics", "climate", "ml"], status: "Active", is_boosted: true, boost_score: 82 },
    { title: "PayMesh", description: "Decentralized payment rails for cross-border SMBs", problem_statement: "SMBs lose 4-7% on international transfers", solution: "Stablecoin settlement layer with fiat on/off ramps", current_stage: "Concept", tags: ["fintech", "payments", "blockchain"], status: "Under Review" },
    { title: "HealthPulse", description: "Wearable-based early disease detection", problem_statement: "Chronic diseases detected too late in 60% of cases", solution: "Continuous biomarker monitoring with predictive alerts", current_stage: "Prototype", tags: ["healthtech", "wearables", "ai"], status: "Active" },
    { title: "FarmSync", description: "IoT crop management for smallholder farmers", problem_statement: "Crop yields 40% below potential due to poor monitoring", solution: "Low-cost sensor network with SMS-based recommendations", current_stage: "Pilot", tags: ["agritech", "iot", "emerging-markets"], status: "Active", is_boosted: true, boost_score: 71 },
  ];

  const ideaIds: string[] = [];
  for (let i = 0; i < ideaData.length; i++) {
    const authorId = profileIds[i % profileIds.length];
    if (!authorId) continue;
    const { data, error } = await supabase.from("ideas").insert({
      ...ideaData[i],
      author_id: authorId,
    }).select("id").maybeSingle();
    if (data) ideaIds.push(data.id);
  }

  // 6. Create idea DNA
  for (const ideaId of ideaIds) {
    const mkScore = () => ({ score: Math.floor(Math.random() * 40) + 55, label: "" });
    await supabase.from("idea_dna").insert({
      idea_id: ideaId,
      market: { ...mkScore(), label: "Market Fit" },
      risk: { ...mkScore(), label: "Risk Assessment" },
      innovation: { ...mkScore(), label: "Innovation Index" },
      revenue: { ...mkScore(), label: "Revenue Potential" },
      overall_score: Math.floor(Math.random() * 30) + 65,
    });
  }

  // 7. Create verifications
  const verificationData = [
    { profile_id: profileIds[0], role: "Innovator", verification_type: "LinkedIn", status: "Pending" },
    { profile_id: profileIds[1], role: "Investor", verification_type: "Document", status: "Pending" },
    { profile_id: profileIds[2], role: "Mentor", verification_type: "LinkedIn", status: "Approved", verified_at: new Date().toISOString() },
    { profile_id: profileIds[3], role: "Innovator", verification_type: "Document", status: "Pending" },
    { profile_id: profileIds[4], role: "Investor", verification_type: "LinkedIn", status: "Rejected", metadata: { reason: "Profile does not match claimed credentials" } },
  ];

  for (const v of verificationData) {
    if (!v.profile_id) continue;
    await supabase.from("user_verifications").insert(v);
  }

  return new Response(JSON.stringify({
    success: true,
    admin: { email, password },
    profiles_created: profileIds.length,
    ideas_created: ideaIds.length,
  }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
});
