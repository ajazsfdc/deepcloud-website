/* Minimal client runtime for the exported Deepcloud site.
   Reuses the page component classes unchanged: it provides DCLogic (state/setState,
   lifecycle) and an in-place template reconciler so CSS animations never restart on
   re-render. Data bindings are emitted by tools/static.py as data-attr / data-ev /
   data-ref / data-t and <x-for>/<x-if>/<x-item> elements. */
(function () {
  function get(scope, path) {
    var parts = String(path).trim().split('.');
    var v = scope;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }
  function tpl(str, scope) {
    return str.replace(/\{\{([^}]+)\}\}/g, function (_, e) {
      var v = get(scope, e);
      return v == null ? '' : String(v);
    });
  }
  var EV = {
    onclick: 'click', oninput: 'input', onchange: 'input', onkeydown: 'keydown',
    onkeypress: 'keypress', onmousemove: 'mousemove', onmouseleave: 'mouseleave',
    onmouseenter: 'mouseenter', onfocus: 'focus', onblur: 'blur', onsubmit: 'submit'
  };

  function DCLogic() {}
  DCLogic.prototype.setState = function (patch) {
    this.state = Object.assign({}, this.state, patch);
    var self = this;
    if (!this._raf) {
      this._raf = requestAnimationFrame(function () { self._raf = 0; self._render(); });
    }
  };
  DCLogic.prototype._boot = function (rootEl) {
    this.props = this.props || {};
    this._root = null;
    this._rootEl = rootEl;
    this._render();                               // first paint (fires refs, fills holes)
    if (this.componentDidMount) this.componentDidMount();
    var self = this;
    window.addEventListener('beforeunload', function () {
      if (self.componentWillUnmount) self.componentWillUnmount();
    });
    return this;
  };
  DCLogic.prototype._render = function () {
    this._vals = (this.renderVals ? this.renderVals() : {}) || {};
    this._apply(this._rootEl, this._vals);
  };
  DCLogic.prototype._apply = function (el, scope) {
    // ref
    var r = el.getAttribute('data-ref');
    if (r && !el._refd) { var f = get(scope, r); if (typeof f === 'function') { el._refd = 1; f(el); } }
    // events (resolved against current scope every render; listener attached once)
    var ev = el.getAttribute('data-ev');
    if (ev) {
      if (!el._h) el._h = {};
      var pairs = ev.split(';');
      for (var i = 0; i < pairs.length; i++) {
        var seg = pairs[i]; if (!seg) continue;
        var ix = seg.indexOf(':'); var type = seg.slice(0, ix); var name = seg.slice(ix + 1);
        el._h[type] = get(scope, name);
        if (!el._evb) {
          (function (el, type) {
            el.addEventListener(type, function (e) { var fn = el._h[type]; if (fn) fn(e); });
          })(el, type);
        }
      }
      el._evb = 1;
    }
    // attribute templates
    var a = el.getAttribute('data-attr');
    if (a) {
      if (!el._am) el._am = JSON.parse(a.replace(/&#39;/g, "'"));
      for (var k in el._am) {
        var val = tpl(el._am[k], scope);
        if (k === 'value' && ('value' in el)) {
          if (document.activeElement !== el && el.value !== val) el.value = val;
        } else if (el.getAttribute(k) !== val) {
          el.setAttribute(k, val);
        }
      }
    }
    // text leaf
    var t = el.getAttribute('data-t');
    if (t != null) {
      var tv = get(scope, t); tv = tv == null ? '' : String(tv);
      if (el.textContent !== tv) el.textContent = tv;
      return;
    }
    var tag = el.tagName;
    if (tag === 'X-FOR') { this._applyFor(el, scope); return; }
    if (tag === 'X-IF') { this._applyIf(el, scope); return; }
    for (var ch = el.firstElementChild; ch; ch = ch.nextElementSibling) this._apply(ch, scope);
  };
  DCLogic.prototype._applyFor = function (el, scope) {
    if (el._tpl == null) { el._tpl = el.innerHTML; el.innerHTML = ''; }
    var list = get(scope, el.getAttribute('data-for')) || [];
    var as = el.getAttribute('data-as');
    while (el.children.length < list.length) {
      var it = document.createElement('x-item'); it.innerHTML = el._tpl; el.appendChild(it);
    }
    while (el.children.length > list.length) el.removeChild(el.lastChild);
    for (var i = 0; i < list.length; i++) {
      var sc = Object.assign({}, scope); sc[as] = list[i];
      var item = el.children[i];
      for (var c = item.firstElementChild; c; c = c.nextElementSibling) this._apply(c, sc);
    }
  };
  DCLogic.prototype._applyIf = function (el, scope) {
    if (el._tpl == null) { el._tpl = el.innerHTML; el.innerHTML = ''; el._shown = false; }
    var cond = get(scope, el.getAttribute('data-if'));
    if (cond) {
      if (!el._shown) { el.innerHTML = el._tpl; el._shown = true; }
      for (var c = el.firstElementChild; c; c = c.nextElementSibling) this._apply(c, scope);
    } else if (el._shown) {
      el.innerHTML = ''; el._shown = false;
    }
  };

  window.DCLogic = DCLogic;
  window.__EVMAP = EV;
})();
