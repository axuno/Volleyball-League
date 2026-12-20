// All scripts go into the same namespace
'use strict';
if (typeof Site === 'undefined') {
    var Site = {};
}
// Define all undefined variables as empty objects
if (typeof bootstrap === 'undefined') {
    var bootstrap = {};
}
if (typeof JL === 'undefined') {
    var JL = {};
} 
if (typeof URLSearchParams === 'undefined') {
    var URLSearchParams = {};
}
if (typeof AbortController === 'undefined') {
    var AbortController = {};
}

/* Handling of forms inside Bootstrap 5 modals */
Site.ModalForm = function () {
    const loggerName = 'JsLogger.Site.ModalForm';

    // language setting is taken from <html lang="iso-code">
    const translations = {
        'en': {
            'modal-form-error-occurred': 'Oops... an error occurred. Please try again.'
        },
        'de': {
            'modal-form-error-occurred': 'Ups... ein Fehler ist aufgetreten. Bitte nochmals versuchen.'
        }
    };

    let submittingElement;

    // create a dynamic DIV element and insert it as first child of BODY
    const modalContainer = document.createElement('div');
    modalContainer.id = `modal-container-${Math.random().toString(36).substring(2, 16)}`;
    document.body.insertAdjacentElement('afterbegin', modalContainer);
    
    // see also: modalFullTemplate
    const modalDialogTemplate = `<div class="modal-dialog">
	<div class="modal-content">
		<div class="modal-header">
			<svg class="icon-svg icon-2x text-danger" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="currentColor" aria-hidden="true"><path d="M440.5 88.5l-52 52L415 167c9.4 9.4 9.4 24.6 0 33.9l-17.4 17.4c11.8 26.1 18.4 55.1 18.4 85.6 0 114.9-93.1 208-208 208S0 418.9 0 304 93.1 96 208 96c30.5 0 59.5 6.6 85.6 18.4L311 97c9.4-9.4 24.6-9.4 33.9 0l26.5 26.5 52-52 17.1 17zM500 60h-24c-6.6 0-12 5.4-12 12s5.4 12 12 12h24c6.6 0 12-5.4 12-12s-5.4-12-12-12zM440 0c-6.6 0-12 5.4-12 12v24c0 6.6 5.4 12 12 12s12-5.4 12-12V12c0-6.6-5.4-12-12-12zm33.9 55l17-17c4.7-4.7 4.7-12.3 0-17-4.7-4.7-12.3-4.7-17 0l-17 17c-4.7 4.7-4.7 12.3 0 17 4.8 4.7 12.4 4.7 17 0zm-67.8 0c4.7 4.7 12.3 4.7 17 0 4.7-4.7 4.7-12.3 0-17l-17-17c-4.7-4.7-12.3-4.7-17 0-4.7 4.7-4.7 12.3 0 17l17 17zm67.8 34c-4.7-4.7-12.3-4.7-17 0-4.7 4.7-4.7 12.3 0 17l17 17c4.7 4.7 12.3 4.7 17 0 4.7-4.7 4.7-12.3 0-17l-17-17zM112 272c0-35.3 28.7-64 64-64 8.8 0 16-7.2 16-16s-7.2-16-16-16c-52.9 0-96 43.1-96 96 0 8.8 7.2 16 16 16s16-7.2 16-16z"/></svg>
			<button type="button" class="btn btn-close" data-bs-dismiss="modal"></button>
		</div>
		<div class="modal-body">
			<div class="text-danger"><span class="h4 text-danger">$0</span> $1</div>
		</div>
	</div>
</div>`;

    // see also: modalDialogTemplate
    // data-keyboard=true allows to close the modal with ESC key
    const modalFullTemplate = `<div class="modal" data-bs-keyboard="true" tabindex="-1">
    ${modalDialogTemplate}
</div>`;

    // requires an element like <button> or <a>, containing data-toggle="site-ajax-modal"
    // e.g. <button type="button" data-toggle="site-ajax-modal" data-target="#id-in-partial-view" data-url="url-to-partial-view">do sth.</button >
    // load the partial view into the placeholder and show the modal
    document.querySelectorAll('[data-toggle="site-ajax-modal"]').forEach(item => {
        item.addEventListener('click', async event => {
            event.preventDefault();
            submittingElement = event.target;
            submittingElement.setAttribute('disabled', 'disabled');
            submittingElement.style.cursor = 'not-allowed';
            showLoading(submittingElement, true);
            // The HTMLElement.dataset property allows access, both in reading and writing mode, 
            // to all the custom data attributes (data-*) set on the element.
            await fetchModalData(item.dataset.url);
        });
    });


    // Enter key in forms with more than one input field will also trigger 'submit'
    modalContainer.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            modalContainer.querySelector('[type="submit"]').click();
        }
    });

    document.addEventListener('click', function (event) {
        if (event == null) return; // Safari: event may be null
        submittingElement = event.target;

        if (event.target.matches('[site-data="submit"]')) {
            event.preventDefault();
            handleSiteDataSubmit();
        }
    });

    /***************************************************************************** 
     * ********************** All functions below this line **********************
     *****************************************************************************/

    /**
     * Shows or hides the loading icon inside a button
     * @param {HTMLElement} btnElement
     * @param {boolean} isOn
     * @returns
     */
    function showLoading(btnElement, isOn) {
        if (!btnElement.classList.contains('btn')) {
            // It's not a bootstrap 5 element displayed as a button
            return;
        }
        if (isOn === true) {
            btnElement.insertAdjacentHTML('afterbegin', '<span id="site-loading-icon" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>');
        } else {
            btnElement.querySelector('#site-loading-icon').remove();
        }
    }

    function fillErrorTemplate(template, errorText, errorNo) {
        return template.replace('$0', errorText).replace('$1', errorNo);
    }

    function getLocalized(key) {
        const locale = document.documentElement.lang;
        const fbLocale = locale.split('-')[0];
        if (translations[locale]) {
            return translations[locale][key];
        } else if (translations[fbLocale]) {
            return translations[fbLocale][key];
        } else if (translations['en']) {
            return translations['en'][key];
        }

        return translations['en'][key];
    }

    /**
     * Fetches a url using a timeout
     * https://dmitripavlutin.com/timeout-fetch-request/
     * @param {string} url - The Url to fetch
     * @param {any} options - The RequestInit options
     * @returns {Response} - The server response
     * @throws {AbortError} on timeout
     */
    async function fetchWithTimeout(url = '', options = {}) {
        const timeout = options.timeout || 5000;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(url, {
            ...options,
            signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (response.status >= 200 && response.status < 300) {
            return response;
        } else {
            throw new Error(response.statusText);
        }
    }
    /**
     * Post data to the server using a timeout
     * @param {any} url - The RequestInfo | Url for the Post
     * @param {any} data - The form data to post
     * @param {any} options - The RequestInit options
     * @returns {Response} - The server response
     * @throws {AbortError} on timeout
     */
    async function postWithTimeout(url = '', data = {}, options = {}) {
        const timeout = options.timeout || 5000;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(url, {
            method: options.method,
            mode: 'cors',
            cache: 'no-cache',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'  // = default; application/json would trigger another ModelBinder! 
            },
            redirect: 'follow',
            referrerPolicy: 'no-referrer',
            // For form submit, this works:
            // body: data, // Object.keys(data).length !== 0 ? data : undefined,
            body: options.method && (options.method.toLowerCase() === 'post') ? data : undefined,
            signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (response.status >= 200 && response.status < 300) {
            return response;
        } else {
            throw new Error(response.statusText);
        }
    }

    /**
     * Checks if the response is JSON and redirects to the redirectUrl if it is set
     * @param {any} data
     * @returns
     */
    function tryHandleJson(data) {
        if (isJson(data)) {
            if (Object.keys(data).length === 0) {
                JL(loggerName).warn({ 'msg': 'JSON result is empty' });
                return false;
            } else {
                if (data.redirectUrl) {
                    window.location.href = data.redirectUrl;
                } else {
                    JL(loggerName).warn({ 'msg': 'JSON redirectUrl is empty' });
                }
                return true;
            }
        }
        return false;
    }

    /**
     * Ensure that data is a partial view, i.e. not containing a BODY element
     * @param {any} data
     * @param {any} actionUrl
     * @returns
     */
    function ensurePartialView(data, actionUrl) {
        // Server should return a PARTIAL view with the form after server side validation.
        // A full page view (identified by BODY element, e.g. caused by a bad action url) would mess up the browser
        if (typeof data === 'string' && !data.match(/<body[^>]*>/gi)) {
            return true;
        }

        JL(loggerName).error({
            'msg': 'Server response is not a partial view',
            'url': actionUrl
        });
        modalContainer.innerHTML = fillErrorTemplate(modalFullTemplate, getLocalized('modal-form-error-occurred'), '');
                
        const theModal = new bootstrap.Modal(modalContainer.querySelector('.modal'), { focus: true, keyboard: true });
        theModal.show();

        return false;
    }

    /**
     * Fetch the data and show it in the modal container
     * @param {any} actionUrl
     */
    async function fetchModalData(actionUrl) {
        try {
            const response = await fetchWithTimeout(actionUrl, { method: 'GET', timeout: 5000 });
            const data = await handleResponseContentType(response);
            
            if (tryHandleJson(data)) return;
            if (!ensurePartialView(data, actionUrl)) return;
            setInnerHtmlWithScripts(modalContainer, data);
            modalContainer.addEventListener('shown.bs.modal', function () {
                const autofocus = document.querySelector('input[autofocus]');
                if (autofocus) autofocus.focus();
            });
            
            const theModal = new bootstrap.Modal(modalContainer.querySelector('.modal'), { focus: true, keyboard: true });
            theModal.show();
        } catch (error) {
            JL(loggerName).error({
                'msg': "Server error response",
                'errorThrown': error,
                'url': actionUrl
            });
            const errorText = error === 'timeout' || error.name === 'AbortError' ? 'Timeout' : error.status;
            modalContainer.innerHTML = fillErrorTemplate(modalFullTemplate, getLocalized('modal-form-error-occurred'), errorText);
            const theModal = new bootstrap.Modal(modalContainer.querySelector('.modal'), { focus: true, keyboard: true });
            theModal.show();
        } finally {
            submittingElement.removeAttribute('disabled');
            submittingElement.style.cursor = '';
            showLoading(submittingElement, false);
        }
    }

    /**
     * Collects the data from the FORM and posts it to the server.
     * A TagHelper creates a button <button type="submit" site-data="submit">Save</button>
     * modalContainer.querySelector('[site-data="submit"]').addEventListener('click', function(event) {}
     * @returns
     */
    async function handleSiteDataSubmit() {
                
        // first search the form where the submitting element is in.
        let form = submittingElement.closest('form');
        // If not found, take the first form inside the modal
        if (!isFormElement(form)) {
            form = submittingElement.closest('.modal').querySelector('form');
        }
        if (!isFormElement(form)) {
            // Try to access the first form in the document
            form = document.forms[0];
        }
        if (!isFormElement(form)) {
            JL(loggerName).error({
                'msg': 'No form found'
            });
            return;
        }

        const elements = document.querySelectorAll('.modal-footer button, .modal-footer input[type="button"], .modal-footer input[type="submit"]');
        for (let i = 0; i < elements.length; i++) {
            elements[i].setAttribute('disabled', 'disabled');
            elements[i].style.cursor = 'not-allowed';
        } // disable elements in footer

        showLoading(submittingElement, true);

        const actionUrl = form.getAttribute('action');
        const formData = new FormData(form); // would be used for 'multipart/form-data '
        const dataToSend = new URLSearchParams(formData); // needed for 'x-www-form-urlencoded'
        const method = form.getAttribute('method');

        await postModalFormData(actionUrl, dataToSend, method);
    }

    /**
     * Post the data to the server
     * @param {any} actionUrl - The Url to use
     * @param {any} postData - The data to post
     * @param {any} method - The method to use
     * @returns
     */
    async function postModalFormData(actionUrl, postData, method) {
        try {
            const options = { method: method };
            const response = await postWithTimeout(actionUrl, postData, options);
            const data = await handleResponseContentType(response);
            
            if (tryHandleJson(data)) return;
            if (!ensurePartialView(data, actionUrl)) return;
            
            // extract the div containing the form
            const tempElement = document.createElement('div'); // this is not added to the DOM
            setInnerHtmlWithScripts(tempElement, data);
            const newModalDialog = tempElement.querySelector('.modal-dialog');
            // requires <input name="IsValid" type="hidden" value="@ViewData.ModelState.IsValid.ToString()" />
            const isValid = newModalDialog.querySelector('[name="IsValid"]');
            // replace body with partial view body from server
            modalContainer.querySelector('.modal-dialog').replaceWith(newModalDialog);
            // remove the modal if the form was processed without model errors
            if (isValid && isValid.value === 'true') {
                bootstrap.Modal.getInstance('.modal').dispose();
            } else {
                const autofocus = document.querySelector('input[autofocus]');
                if (autofocus) autofocus.focus();
            }
        } catch (error) {
            JL(loggerName).error({
                'msg': 'Server error response',
                'errorThrown': error,
                'url': actionUrl,
                'requestData': postData
            });
            // The modal container is still visible, and only the modal-dialog part will be replaced with the error message:
            modalContainer.querySelector('.modal-dialog').replaceWith(fillErrorTemplate(modalDialogTemplate, getLocalized('modal-form-error-occurred'), error.name));

        } finally {
            const elements = document.querySelectorAll('.modal-footer button, .modal-footer input[type="button"], .modal-footer input[type="submit"]');
            for (let i = 0; i < elements.length; i++) {
                elements[i].removeAttribute('disabled');
                elements[i].style.cursor = '';
            } // re-enable elements in footer

            showLoading(submittingElement, false);
        }
    }

    /**
     * Return the server response as text or json, depending on ContentType
     * @param {any} response
     * @throws {Error} if there is no supported content type
     * @returns text or json
     */
    async function handleResponseContentType(response) {
        
        const contentType = response.headers.get('content-type');

        if (contentType == null || contentType.startsWith('text/')) return await response.text();
        else if (contentType.startsWith('application/json;')) return await response.json();
        else throw new Error(`Unsupported response content-type: ${contentType}`);
    }

    /**
     * Sets the inner HTML of the target element in a way,
     * that code in included <script> elements will execute.
     * Background: Just setting Element.innerHTML will not activate scripts.
     * Note: The scripts will run, in the moment when
     *   * the target element already is in the DOM, or
     *   * the target will be added to the DOM e.g. with Element.appendChild(target)
     *     or Element.replaceWith(target)
     * Source: https://stackoverflow.com/questions/2592092/executing-script-elements-inserted-with-innerhtml
     * Demo: http://plnkr.co/edit/MMegiu?p=preview
     * @param {HTMLElement} elem - Target HTMLElement
     * @param {string} html - HTML string
     */
    function setInnerHtmlWithScripts(elem, html) {
        elem.innerHTML = html;
        [].forEach.call(elem.querySelectorAll('script'), oldScript => {
            const newScript = document.createElement('script');
            [].forEach.call(oldScript.attributes, attr => 
                newScript.setAttribute(attr.name, attr.value));
            
            newScript.appendChild(document.createTextNode(oldScript.innerHTML));
            oldScript.parentNode.replaceChild(newScript, oldScript);
        });
    }

    /**
     * Tests whether the parameter is JSON
     * @param {any} m
     * @returns {boolean} true or false
     */
    function isJson(m) {
        try {
            return (typeof m === 'object' && typeof JSON.stringify(m) === 'string');
        } catch (e) {
            return false;
        }
    }

    /**
     * Test whether the element is a HTML FORM element.
     * @param {any} element
     * @returns {boolean} true or false
     */
    function isFormElement(element) {
        return (element instanceof HTMLFormElement);
    }

};
Site.ModalForm();
