/* The English classroom uses the park's family session and invitation storage. */
(() => {
  'use strict';

  let statusJob, dialog;
  let knownFamilyConfig = false;
  function hasSavedInvitation() {
    try { return Boolean(localStorage.getItem('number-forest-ai-invite-v1')); }
    catch { return false; }
  }
  function connections() { return {connection:window.AiConnection}; }

  function observe() {
    if (!statusJob) {
      const {connection} = connections();
      statusJob = connection.status(undefined, {preferInvitation: true}).finally(() => { statusJob = null; });
    }
    return statusJob;
  }

  async function inspectDetails() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4200);
    try {
      const state = await connections().connection.inspect(controller.signal, {preferInvitation: true});
      if (state.manualAvailable) knownFamilyConfig = !!state.config && state.config.mode !== 'invite';
      if (state.canRestoreInvitation || (state.config?.model && state.config.capabilities?.text === true)) {
        return {mode:'connected', image:state.canRestoreInvitation || state.config?.capabilities?.image === true};
      }
      const previousConfig = state.config || state.remembered || knownFamilyConfig
        || (!state.invitationAvailable && hasSavedInvitation());
      return {mode:previousConfig ? 'unavailable' : 'unconfigured', image:false};
    } catch {
      return {mode:knownFamilyConfig || hasSavedInvitation() ? 'unavailable' : 'unconfigured', image:false};
    } finally {clearTimeout(timer);}
  }

  async function inspect() { return (await inspectDetails()).mode; }

  async function photo(lessonId, stepIndex, image, signal) {
    const state = await observe();
    if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
    if (state.config?.capabilities?.image !== true) throw Error('The connected model could not read a photo.');
    return connections().connection.englishPhoto({lessonId, stepIndex, image}, signal);
  }

  async function ready() {
    try {
      return (await observe()).config?.capabilities?.text === true;
    } catch {
      return false;
    }
  }

  async function request(messages, {signal, lessonId, stepIndex, draft} = {}) {
    const {connection} = connections();
    const lesson = window.LESSONS.find(item => item.id === lessonId) || window.EnglishPracticeWriting?.find(item => item.id === lessonId);
    const format = window.EnglishWritingReview.responseFormat(lesson, stepIndex);
    const result = await connection.englishReview({lessonId, stepIndex, draft}, messages, format, signal);
    if (!result || typeof result.text !== 'string' || !result.text.trim()) {
      throw new Error('The review was incomplete. Please try again.');
    }
    return result.text;
  }

  const connectionErrors = {
    invite_invalid:'Enter a valid invitation code.',
    invite_unlock_failed:'This invitation did not unlock. Check the code with the person who invited you.',
    invite_crypto_unavailable:'Open the lesson over HTTPS or on localhost to use an invitation.',
    INVITE_UNAVAILABLE:'This invitation is no longer active. Check with the person who invited you or use your own key.',
    connector_unavailable:'Open this lesson through your family connector to use your own API key.',
    INVALID_CONNECTION:'Check your connection details and try again.',
    UPSTREAM_FAILED:'The provider could not complete this request. Check your connection or try again later.',
    UPSTREAM_RATE_LIMIT:'The provider has reached its request limit. Try again later.',
    DRAFT_EXPIRED:'This setup session expired. Enter the key again.',
    MODEL_NOT_FOUND:'Refresh the list and choose a model.',
    TEST_REQUIRED:'Test the selected model before applying it.'
  };
  function open(onClose) {
    if (dialog?.open) return;
    const panel = document.createElement('dialog');
    dialog = panel;
    panel.id = 'english-ai-settings';
    panel.className = 'll-english';
    panel.lang = 'en';
    panel.setAttribute('aria-labelledby', 'english-ai-heading');
    panel.innerHTML = `
      <header><h2 id="english-ai-heading">Family AI settings</h2>
        <button type="button" class="secondary" data-ai-action="close" autofocus>Close settings</button></header>
      <p id="english-ai-current" aria-live="polite">Checking this connection…</p>
      <fieldset id="english-ai-controls" disabled>
        <div class="ai-settings-choices">
          <button type="button" class="secondary" data-ai-action="invite-route" aria-controls="english-ai-invite" aria-pressed="false" hidden>Use an invitation</button>
          <button type="button" class="secondary" data-ai-action="key-route" aria-controls="english-ai-manual" aria-pressed="false" hidden>Use my API key</button>
        </div>
        <section id="english-ai-invite" hidden>
          <p>An invitation connects to OpenRouter Free. We will test the connection first.</p>
          <label for="english-ai-code">Invitation code</label>
          <input id="english-ai-code" type="password" autocomplete="off" maxlength="256" spellcheck="false">
          <label class="ai-settings-remember"><input id="english-ai-remember" type="checkbox" checked>Remember this code in this browser</label>
          <button type="button" class="primary" data-ai-action="unlock">Connect with this code</button>
        </section>
        <section id="english-ai-manual" hidden>
          <p>Your key stays in memory for this family session. Your provider charges for tests and reviews at the rate for your chosen model.</p>
          <label for="english-ai-provider">Provider</label>
          <select id="english-ai-provider"><option value="">Choose a provider</option><option value="deepseek">DeepSeek</option><option value="openrouter">OpenRouter</option></select>
          <label for="english-ai-key">API Key</label>
          <input id="english-ai-key" type="password" autocomplete="off" maxlength="512" spellcheck="false">
          <button type="button" class="secondary" data-ai-action="connect-key">Find models</button>
          <div id="english-ai-models" hidden>
            <label for="english-ai-model">Available models</label>
            <select id="english-ai-model"><option value="">Choose a model</option></select>
            <div class="ai-settings-choices"><button type="button" class="secondary" data-ai-action="test-model" disabled>Test model</button>
            <button type="button" class="primary" data-ai-action="apply-model" disabled>Use this model</button></div>
          </div>
        </section>
        <p id="english-ai-static" hidden></p>
        <button type="button" class="secondary" data-ai-action="retry-invite" hidden>Test saved invitation</button>
        <button type="button" class="secondary" data-ai-action="disconnect" hidden>Disconnect and clear invitation</button>
      </fieldset>
      <p id="english-ai-message" role="status" aria-live="polite"></p>`;
    document.body.append(panel);
    const find = id => panel.querySelector('#english-ai-' + id);
    const action = name => panel.querySelector('[data-ai-action="' + name + '"]');
    const message = text => { find('message').textContent = text; };
    const opener = document.activeElement;
    let controller, route = '', draftId = '', tested = '', closed = false;
    let connection;
    try { connection = connections().connection; } catch { /* The form can still explain the failure. */ }

    function selectRoute(next) {
      route = next;
      ['invite', 'manual'].forEach(choice => { find(choice).hidden = choice !== route; });
      action('invite-route').setAttribute('aria-pressed', String(next === 'invite'));
      action('key-route').setAttribute('aria-pressed', String(next === 'manual'));
    }
    function refresh(state) {
      const config = state.canRestoreInvitation ? null : state.config;
      const provider = config?.provider === 'deepseek' ? 'DeepSeek' : 'OpenRouter';
      find('current').textContent = config ? 'Connected to ' + provider + ' · ' + config.model
        : state.remembered ? 'This browser has a saved invitation.' : 'Choose how to connect for writing feedback.';
      action('invite-route').hidden = !state.invitationAvailable;
      action('key-route').hidden = !state.manualAvailable;
      action('disconnect').hidden = !config && !state.remembered;
      action('retry-invite').hidden = !!config || !state.remembered;
      if (!state.manualAvailable) {
        find('static').textContent = state.invitationAvailable
          ? 'To use your own API key, open the lesson through your family connector.'
          : 'Use the family connector address or open this lesson on an HTTPS site that accepts invitations.';
      }
      find('static').hidden = !!state.manualAvailable;
      if (!config && !route && state.invitationAvailable && !state.manualAvailable) selectRoute('invite');
      if (!config && !route && state.manualAvailable && !state.invitationAvailable) selectRoute('manual');
    }
    function resetModels() {
      draftId = ''; tested = '';
      find('models').hidden = true;
      find('model').replaceChildren(new Option('Choose a model', ''));
      action('test-model').disabled = true;
      action('apply-model').disabled = true;
    }
    function resetInputs() {
      find('code').value = ''; find('key').value = ''; find('provider').value = '';
      resetModels();
    }
    async function run(description, operation, fallback='The connection did not finish. Check your connection and try again.') {
      if (controller || closed) return;
      const job = new AbortController();
      controller = job;
      find('controls').disabled = true;
      message(description);
      try { await operation(job.signal); }
      catch (error) {
        if (!closed && !job.signal.aborted) message(connectionErrors[error?.code] || fallback);
      } finally {
        if (controller === job) controller = null;
        if (!closed) find('controls').disabled = false;
      }
    }
    function close() {
      if (closed) return;
      closed = true;
      controller?.abort();
      resetInputs();
      panel.close(); panel.remove();
      if (dialog === panel) dialog = null;
      if (opener?.isConnected) opener.focus({preventScroll: true});
      onClose?.();
    }
    find('provider').addEventListener('change', () => { resetModels(); message(''); });
    find('key').addEventListener('input', () => { if (draftId) { resetModels(); message(''); } });
    find('model').addEventListener('change', () => {
      tested = '';
      action('apply-model').disabled = true;
      action('test-model').disabled = !find('model').value;
      message('');
    });
    panel.addEventListener('cancel', event => { event.preventDefault(); close(); });
    panel.addEventListener('click', event => {
      const choice = event.target.closest('[data-ai-action]')?.dataset.aiAction;
      if (choice === 'close') { close(); return; }
      if (!choice || controller || !connection) return;
      if (choice === 'invite-route' || choice === 'key-route') {
        resetInputs(); selectRoute(choice === 'invite-route' ? 'invite' : 'manual'); message('');
        find(route === 'invite' ? 'code' : 'provider').focus();
      } else if (choice === 'unlock') {
        if (!find('code').value) { message('Enter your invitation code.'); find('code').focus(); return; }
        run('Testing the free connection…', async signal => {
          const code = find('code').value;
          find('code').value = '';
          const state = await connection.unlockInvitation(code, find('remember').checked, signal);
          if (closed) return;
          selectRoute(''); refresh(state); message(state.storageWarning ? 'Connected for this session. This browser could not save your choice for next time.' : 'Your invitation is connected. You can return to the lesson.');
        });
      } else if (choice === 'retry-invite') {
        run('Testing the saved invitation…', async signal => {
          const state = await connection.retryInvitation(signal);
          if (closed) return;
          selectRoute(''); refresh(state); message(state.storageWarning ? 'Connected for this session. This browser could not save your choice for next time.' : 'Your invitation is connected. You can return to the lesson.');
        });
      } else if (choice === 'connect-key') {
        const provider = find('provider').value;
        if (!provider) { message('Choose a provider first.'); find('provider').focus(); return; }
        if (!find('key').value.trim()) { message('Enter your API key.'); find('key').focus(); return; }
        run('Looking up available models…', async signal => {
          const value = find('key').value.trim();
          find('key').value = '';
          resetModels();
          const result = await connection.connect(provider, value, signal);
          if (closed) return;
          draftId = result.draftId;
          for (const model of result.models) {
            const label = model.name && model.name !== model.id ? model.name + ' · ' + model.id : model.id;
            find('model').add(new Option(label, model.id));
          }
          find('models').hidden = false; message('Choose a model, then test the connection.');
        });
      } else if (choice === 'test-model') {
        const model = find('model').value;
        if (!draftId || !model) return;
        run('Testing the selected model…', async signal => {
          const result = await connection.test(draftId, model, signal);
          if (closed) return;
          tested = result.tested && result.capabilities?.text ? model : '';
          action('apply-model').disabled = !tested;
          message(tested ? 'Test passed. Select “Use this model” to enable feedback.' : 'This model could not complete the text test. Choose another model.');
        });
      } else if (choice === 'apply-model' && tested && tested === find('model').value) {
        run('Saving the connection…', async signal => {
          await connection.apply(draftId, tested, false, signal);
          if (closed) return;
          resetInputs(); selectRoute(''); refresh(connection.snapshot());
          message('Your model is ready for this session. You can return to the lesson.');
        });
      } else if (choice === 'disconnect') {
        run('Clearing the connection…', async signal => {
          await connection.clear(signal);
          knownFamilyConfig = false;
          if (closed) return;
          resetInputs(); selectRoute(''); refresh(connection.snapshot());
          message('Disconnected. The invitation saved on this site was cleared.');
        }, 'Settings could not be fully cleared. Try again. To remove a saved invitation from this browser, clear this site’s data.');
      }
    });
    panel.showModal();
    run('Checking the connection…', async signal => {
      const state = await connection.inspect(signal);
      if (closed) return;
      refresh(state);
      if(state.message && state.remembered)message('Check your saved invitation or enter the code again.');
      else message('');
    });
  }

  window.EnglishAISettings = Object.freeze({inspect, inspectDetails, ready, open, request, photo});
})();
