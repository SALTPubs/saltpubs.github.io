/* Python 预览不执行 PHP；用同一份事件 JSON 回退，保留现有 FullCalendar。 */
(() => {
  const status = document.getElementById('calendar-status');
  const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  fetch('json/events.json').then(response => {
    if (!response.ok) throw new Error('Event archive unavailable');
    return response.json();
  }).then(events => {
    const sorted = [...events].sort((a,b) => b.start.localeCompare(a.start));
    const latest = sorted[0]?.start;
    status.textContent = `Event archive${latest ? ` · Latest recorded event: ${latest}` : ''}. ${local ? 'Local preview reads the original JSON; the PHP service is not executed.' : 'Original event dates are retained.'}`;
    const list = document.getElementById('event-list');
    for (const event of sorted) {
      const li = document.createElement('li');
      li.append(`${event.start}${event.end ? ` – ${event.end}` : ''} · `);
      if (event.url) { const a=document.createElement('a'); a.href=event.url; a.textContent=event.title; li.append(a); }
      else li.append(event.title);
      list.append(li);
    }
    $('#calendar').fullCalendar({
      header:{left:'prev,next today',center:'title',right:'month,agendaWeek,agendaDay'},
      buttonText:{prev:'previous',next:'next'},
      defaultDate:latest || undefined, editable:false, eventLimit:true,
      events: local ? events : function(start,end,timezone,callback) {
        $.ajax({url:'php/get-events.php',data:{start:start.format(),end:end.format(),timezone:timezone}})
          .done(data => {
            try { callback(typeof data === 'string' ? JSON.parse(data) : data); }
            catch { callback(events); status.textContent='Event archive · PHP unavailable; displaying the original JSON.'; }
          }).fail(() => { callback(events); status.textContent='Event archive · PHP unavailable; displaying the original JSON.'; });
      }
    });
  }).catch(() => { status.textContent='The event archive could not be loaded. Please refresh or contact the lab.'; });
})();
