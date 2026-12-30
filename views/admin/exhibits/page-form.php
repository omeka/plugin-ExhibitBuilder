<?php
$title = ($actionName == 'Add') ? __('Add Page') : __('Edit Page "%s"', $exhibit_page->title);
echo head(array('title'=> $title, 'bodyclass'=>'exhibits'));
?>
<div id="exhibits-breadcrumb">
    <a href="<?php echo html_escape(url('exhibits')); ?>"><?php echo __('Exhibits'); ?></a> &gt;
    <a href="<?php echo html_escape(url('exhibits/edit/' . $exhibit['id']));?>"><?php echo html_escape($exhibit['title']); ?></a>  &gt;
    <?php echo html_escape($title); ?>
</div>
<?php echo flash(); ?>
<form id="exhibit-page-form" method="post">
    <?php if($exhibit_page->exists()): ?>
    <input type='hidden' name='record_last_modified' value='<?php echo $exhibit_page->modified; ?>'></input>
    <?php endif; ?>
    <div class="seven columns alpha">
    <fieldset>
        <div class="field">
            <div class="two columns alpha">
            <?php echo $this->formLabel('title', __('Page Title')); ?>
            </div>
            <div class="inputs five columns omega">
            <?php echo $this->formText('title', $exhibit_page->title); ?>
            </div>
        </div>
        <div class="field">
            <div class="two columns alpha">
            <?php echo $this->formLabel('short_title', __('Menu Link Title')); ?>
            </div>
            <div class="inputs five columns omega">
            <p class="explanation" id="short_title-explanation"><?php echo __('Optionally use a shorter title in the exhibit menu'); ?></p>
            <?php echo $this->formText('short_title', $exhibit_page->short_title, ['aria-describedby' => 'short_title-explanation']); ?>
            </div>
        </div>
        <div class="field">
            <div class="two columns alpha">
                <?php echo $this->formLabel('slug', __('Page Slug')); ?>
            </div>
            <div class="inputs five columns omega">
                <p class="explanation" id="slug-explanation"><?php echo __('No spaces or special characters allowed'); ?></p>
                <?php echo $this->formText('slug', $exhibit_page->slug, ['aria-describedby' => 'slug-explanation']); ?>
            </div>
        </div>
        <h2><?php echo __('Page Layout Options'); ?></h2>
        <div class="field">
            <?php if (count($page_templates) > 1): ?>
            <div class="two columns alpha">
                <?php echo $this->formLabel('layout_data[template]', __('Template')); ?>
            </div>
            <div class="inputs five columns omega">
                <?php echo $this->formSelect('layout_data[template]', $exhibit_page->getLayoutData('template'), [], $page_templates); ?>
            </div>
            <?php else: ?>
            <div class="two columns alpha">
                <label><?php echo __('Template'); ?></label>
            </div>
            <div class="inputs five columns omega">
                <p class="value"><?php echo __('Default'); ?></p>
            </div>
            <?php endif; ?>
        </div>
        <div class="field">
            <div class="two columns alpha">
                <?php echo $this->formLabel('layout_data[class]', __('Class')); ?>
            </div>
            <div class="inputs five columns omega">
                <?php echo $this->formText('layout_data[class]', $exhibit_page->getLayoutData('class')); ?>
            </div>
        </div>
    </fieldset>
    <fieldset id="block-container">
        <h2><?php echo __('Content'); ?></h2>
        <div class="expand-collapse">
        <button type="button" class="small button expand" data-success-message="<?php echo __('All blocks are expanded.'); ?>"><?php echo __('Expand All'); ?></button>
        <button type="button" class="small button collapse" data-success-message="<?php echo __('All blocks are collapsed.'); ?>"><?php echo __('Collapse All'); ?></button>
        <div id="expand-collapse-sr-alerts" class="sr-only" aria-live="polite"></div>
        <div id="expand-collapse-sr-alerts-repeat" class="sr-only" aria-live="polite"></div>
        </div>
        <p class="instructions"><?php echo __('To reorder blocks and items, click and drag them to the preferred location.'); ?></p>
        <?php
        foreach ($exhibit_page->getPageBlocks() as $index => $block):
            $block->order = $index + 1;
            echo $this->partial('exhibits/block-form.php', array('block' => $block, 'exhibit' => $exhibit));
        endforeach;
        ?>
        <div class="add-block">
            <h3><?php echo __('New Block'); ?></h3>
            <fieldset class="layout-select" role="group" aria-labelledby="select-layout-heading">
                <legend><h4><?php echo __('Select layout'); ?></h4></legend>
                <div class="layout-thumbs">
                <?php
                    $layouts = ExhibitLayout::getLayouts();
                    foreach ($layouts as $layout) {
                        $layout_id = html_escape($layout->id);
                        $layout_name = html_escape($layout->name);
                        echo '<div class="layout" id="' . $layout_id . '" data-success-message="' . __('%s added above.', $layout_name) . '">';
                        echo '<img src="' . html_escape($layout->getIconUrl()) . '" alt="">';
                        echo '<label>';
                        echo '<input type="radio" aria-describedby="layout-' . $layout_id . '-description" name="new-block-layout" value="'. $layout_id .'">';
                        echo $layout_name;
                        echo '</label>';
                        echo '</div>';
                    }
                    foreach ($layouts as $layout) {
                        $layout_id = html_escape($layout->id);
                        echo '<div id="layout-' . $layout_id . '-description" class="' . $layout_id . ' layout-description">';
                        echo $layout->description;
                        echo '</div>';
                    }
                ?>
                <div id="layout-sr-alert" aria-live="polite" class="sr-only"></div>
                <div id="layout-sr-alert-repeat" aria-live="polite" class="sr-only"></div>
                <button type="button" class="add-link big button" disabled><?php echo __('Add new content block'); ?></button>
                </div>
            </fieldset>
        </div>
    </fieldset>
    </div>
    <?php echo $csrf; ?>
    <div class="three columns omega">
        <div id="save" class="panel">
            <?php echo $this->formSubmit('continue', __('Save Changes'), array('class'=>'submit big green button')); ?>
            <?php echo $this->formSubmit('add-another-page', __('Save and Add Another Page'), array('class'=>'submit big green button')); ?>
            <?php if ($exhibit_page->exists()): ?>
                <?php echo exhibit_builder_link_to_exhibit($exhibit, __('View Public Page'), array('class' => 'big blue button', 'target' => '_blank'), $exhibit_page); ?>
            <?php endif; ?>
        </div>
    </div>
</form>
<div id="attachment-panel" title="<?php echo html_escape(__('Attach an Item')); ?>">
    <div id="item-form">
        <div class="browse-controls">
            <button type="button" id="revert-selected-item">Revert to Selected Item</button>
            <button type="button" class="search-toggle show-form blue active" aria-label="<?php echo __('Show Search Form'); ?>" title="<?php echo __('Show Search Form'); ?>"></button>
            <button type="button" class="search-toggle hide-form blue" aria-label="<?php echo __('Hide Search Form'); ?>" title="<?php echo __('Hide Search Form'); ?>"></button>
        </div>
        <div id="page-search-form" class="container-twelve">
        <?php
            $action = url(array('module' => 'exhibit-builder',
                'controller' => 'items', 'action' => 'browse'), 'default', array(), true);
            echo items_search_form(array('id' => 'search'), $action);
        ?>
        </div>
        <div id="item-select"></div>
    </div>
    <div id="attachment-options">
        <button type="button" id="change-selected-item"><?php echo __('Change Selected Item'); ?></button>
        <div class="options">
            <div id="attachment-item-options"></div>
            <div class="item-caption">
                <p class="direction"><?php echo __('Provide a caption.'); ?></p>
                <div class="inputs">
                    <?php echo $this->formTextarea('caption', '', array('rows' => 3, 'id' => 'attachment-caption')); ?>
                </div>
            </div>
        </div>
        <div id="attachment-save">
            <button type="submit" id="apply-attachment"><?php echo __('Apply'); ?></button>
        </div>
    </div>
    <div id="attachment-panel-loading"><span class="spinner"></span></div>
</div>
<script type="text/javascript">
jQuery(document).ready(function () {
    Omeka.ExhibitBuilder.setUpBlocks(<?php echo js_escape(url('exhibits/block-form/' . $exhibit->id)); ?>);
    Omeka.ExhibitBuilder.setUpItemsSelect(<?php echo js_escape(url('exhibits/attachment-item-options')); ?>);
    Omeka.ExhibitBuilder.setUpAttachments(<?php echo js_escape(url('exhibits/attachment')); ?>, <?php echo js_escape(url('exhibits/attachment-item-options')); ?>);
    Omeka.manageDrawers('#block-container', '.block-form');
    Omeka.manageDrawers('#block-container', '.layout-options');
    <?php
    if ($exhibit_page->exists()) {
        $validateUrl = url(
            array('action' => 'validate-page', 'id' => $exhibit_page->id),
            'exhibitStandard', array(), true);
    } else {
        $validateUrl = url(
            array('action' => 'validate-page', 'exhibit_id' => $exhibit_page->exhibit_id,
                'parent_id' => $exhibit_page->parent_id),
            'exhibitAction', array(), true);
    }
    ?>
    Omeka.ExhibitBuilder.setUpPageValidate(<?php echo js_escape($validateUrl); ?>);

    Omeka.wysiwyg();
    jQuery(document).on('exhibit-builder-refresh-wysiwyg', function (event) {
        // Add tinyMCE to all textareas in the div where the item was attached.
        jQuery(event.target).find('textarea').each(function () {
            tinyMCE.EditorManager.execCommand('mceAddEditor', false, this.id);
        });
    });
});
</script>
<?php echo foot(); ?>
