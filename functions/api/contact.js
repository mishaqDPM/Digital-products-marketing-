
export async function onRequestPost(context) {
  try {
    const { request, env } = context;
    const data = await request.json();

    const clean = (value) =>
      typeof value === "string" ? value.trim() : "";

    const name = clean(data.name);
    const email = clean(data.email).toLowerCase();
    const phone = clean(data.phone);

    const company = clean(data.company);
    const website = clean(data.website);
    const social_link = clean(data.social_link);
    const service = clean(data.service);
    const budget = clean(data.budget);
    const country = clean(data.country);
    const message = clean(data.message);

    // At least one unique contact detail is required
    if (!email && !phone) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Email or phone number is required."
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    // Normalize phone for matching
    const normalizedPhone = phone.replace(/\D/g, "");

    // Remove common phone formatting characters in D1
    const phoneSQL = `
      REPLACE(
        REPLACE(
          REPLACE(
            REPLACE(
              REPLACE(
                REPLACE(phone, ' ', ''),
              '-', ''),
            '(', ''),
          ')', ''),
        '+', ''),
      '.', '')
    `;

    // Find existing lead by email OR phone
    let conditions = [];
    let params = [];

    if (email) {
      conditions.push("LOWER(TRIM(email)) = ?");
      params.push(email);
    }

    if (normalizedPhone) {
      conditions.push(`${phoneSQL} = ?`);
      params.push(normalizedPhone);
    }

    const existing = await env.DB.prepare(`
      SELECT id, email, phone
      FROM leads
      WHERE ${conditions.join(" OR ")}
    `)
      .bind(...params)
      .all();

    const matches = existing.results || [];

    // Prevent updating the wrong customer's record
    if (matches.length > 1) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Email and phone match multiple existing leads. Please review the records."
        }),
        {
          status: 409,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    if (matches.length === 1) {
      // Update existing lead.
      // Empty incoming fields will preserve existing information.
      const leadId = matches[0].id;

      await env.DB.prepare(`
        UPDATE leads SET
          name = CASE WHEN ? <> '' THEN ? ELSE name END,
          email = CASE WHEN ? <> '' THEN ? ELSE email END,
          phone = CASE WHEN ? <> '' THEN ? ELSE phone END,
          company = CASE WHEN ? <> '' THEN ? ELSE company END,
          website = CASE WHEN ? <> '' THEN ? ELSE website END,
          social_link = CASE WHEN ? <> '' THEN ? ELSE social_link END,
          service = CASE WHEN ? <> '' THEN ? ELSE service END,
          budget = CASE WHEN ? <> '' THEN ? ELSE budget END,
          country = CASE WHEN ? <> '' THEN ? ELSE country END,
          message = CASE WHEN ? <> '' THEN ? ELSE message END
        WHERE id = ?
      `)
        .bind(
          name, name,
          email, email,
          phone, phone,
          company, company,
          website, website,
          social_link, social_link,
          service, service,
          budget, budget,
          country, country,
          message, message,
          leadId
        )
        .run();

      return new Response(
        JSON.stringify({
          success: true,
          action: "updated",
          message: "Existing lead updated successfully."
        }),
        {
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    // No matching lead: create a new record
    await env.DB.prepare(`
      INSERT INTO leads (
        name,
        email,
        phone,
        company,
        website,
        social_link,
        service,
        budget,
        country,
        message
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
      .bind(
        name,
        email,
        phone,
        company,
        website,
        social_link,
        service,
        budget,
        country,
        message
      )
      .run();

    return new Response(
      JSON.stringify({
        success: true,
        action: "created",
        message: "New lead submitted successfully."
      }),
      {
        headers: { "Content-Type": "application/json" }
      }
    );

  } catch (err) {
    return new Response(
      JSON.stringify({
        success: false,
        error: err.message
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
}
