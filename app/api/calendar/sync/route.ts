import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth';
import ICAL from 'ical.js';

export const runtime = 'nodejs';

// The feed gives all-day dates and times without a timezone; both mean Korean time (UTC+9).
function toUtcDate(time: ICAL.Time): Date {
  if (!time.isDate && time.zone !== ICAL.Timezone.localTimezone) return time.toJSDate();
  return new Date(Date.UTC(time.year, time.month - 1, time.day, time.hour - 9, time.minute, time.second));
}

export async function POST(req: Request) {
  console.log('[CALENDAR_SYNC] Sync process started (using ical.js)');
  
  try {
    // Auth check: Verify the user is an admin using centralized utility
    await requireAdmin();
    
    // Use centralized admin client for all privileged operations
    const supabase = createAdminClient();

    // 1. Fetch the school calendar .ics
    const CALENDAR_URL = 'https://www.dis.sc.kr/calendar/calendar_354.ics';
    console.log('[CALENDAR_SYNC] Fetching from verified URL:', CALENDAR_URL);
    
    const response = await fetch(CALENDAR_URL, {
      headers: { 
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
        'Accept': 'text/calendar, text/plain, */*'
      },
      next: { revalidate: 0 }
    });

    if (!response.ok) {
      return NextResponse.json({ 
        error: `School website returned an error: ${response.status} ${response.statusText}`,
        success: false 
      }, { status: 500 });
    }

    const icsContent = await response.text();
    console.log('[CALENDAR_SYNC] Received content length:', icsContent.length);

    // 2. Parse using ical.js
    let eventArray = [];
    try {
      const jcalData = ICAL.parse(icsContent);
      const vcalendar = new ICAL.Component(jcalData);
      const vevents = vcalendar.getAllSubcomponents('vevent');
      
      console.log('[CALENDAR_SYNC] Parsed total VEVENTS:', vevents.length);

      eventArray = vevents.filter((vevent: any) => vevent.hasProperty('dtstart')).map((vevent: any) => {
        const event = new ICAL.Event(vevent);
        return {
          title: event.summary,
          start_time: toUtcDate(event.startDate).toISOString(),
          end_time: toUtcDate(event.endDate).toISOString(),
          location: event.location || null,
          description: event.description || null,
          source: 'school',
          last_synced: new Date().toISOString()
        };
      }).filter((e: any) => e.title && e.start_time);

    } catch (parseErr: any) {
      console.error('[CALENDAR_SYNC_PARSE_ERROR]', parseErr);
      return NextResponse.json({ 
        error: `Parsing failed: ${parseErr.message}. The calendar format might have changed.`,
        success: false 
      }, { status: 500 });
    }

    if (eventArray.length === 0) {
      return NextResponse.json({ 
        error: 'No valid events found in the school feed.',
        success: false 
      });
    }

    // 3. Clear and Refresh
    console.log('[CALENDAR_SYNC] Refreshing database events...');
    const { data: previousEvents, error: readError } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('source', 'school');

    if (readError) throw readError;

    const { error: deleteError } = await supabase
      .from('calendar_events')
      .delete()
      .eq('source', 'school');

    if (deleteError) throw deleteError;

    const { error: insertError } = await supabase
      .from('calendar_events')
      .insert(eventArray);

    if (insertError) {
      // Put the old events back so a failed sync does not leave the calendar empty
      if (previousEvents.length > 0) {
        const { error: restoreError } = await supabase.from('calendar_events').insert(previousEvents);
        if (restoreError) console.error('[CALENDAR_SYNC] Restoring previous events failed:', restoreError);
      }
      throw insertError;
    }

    console.log('[CALENDAR_SYNC] Successfully indexed', eventArray.length, 'events');
    return NextResponse.json({ 
      success: true, 
      count: eventArray.length,
      message: 'School calendar synced successfully'
    });

  } catch (error: any) {
    console.error('[CALENDAR_SYNC_CRITICAL_ERROR]', error);
    return NextResponse.json({ 
      error: `Internal server error: ${error.message}`,
      success: false 
    }, { status: error.message?.startsWith('Unauthorized') ? 403 : 500 });
  }
}
