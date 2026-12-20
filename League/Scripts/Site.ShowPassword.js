// All scripts go into the same namespace
if (typeof Site === 'undefined') {
    var Site = {};
}
/*
Make characters of an <input type="password"/> field visible/invisible.

Example:
<div class="form-group">
    <label asp-for="Password" class="form-label"></label>
==> <div class="input-group">
==>     <input asp-for="Password" class="form-control" />
==>     <span class="input-group-append input-group-text" style="cursor: pointer" onclick="Site.ShowHidePassword(this)">
==>         <i class="bi bi-eye-fill"></i>
        </span>
    </div>
    <span asp-validation-for="Password" class="text-danger"></span>
</div>
*/
Site.ShowHidePassword = function(eyeButton) {
    var icon = eyeButton.querySelector('.bi');
    if (icon.classList.contains('bi-eye-fill')) {
        icon.classList.remove('bi-eye-fill');
        icon.classList.add('bi-eye-slash-fill');
        eyeButton.parentNode.querySelector('input').setAttribute('type', 'text');
    } else {
        icon.classList.remove('bi-eye-slash-fill');
        icon.classList.add('bi-eye-fill');
        eyeButton.parentNode.querySelector('input').setAttribute('type', 'password');
    }
};

