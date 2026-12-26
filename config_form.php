<?php $view = get_view(); ?>
<div class="field">
    <div class="two columns alpha">
        <?php echo $view->formLabel('exhibit_builder_sort_browse', __('Sorting Exhibits')); ?>
    </div>
    <div class="inputs five columns omega">
        <p class="explanation" id="exhibit_builder_sort_browse-explanation">
            <?php echo __("The default method by which you wish to sort the listing of exhibits on the exhibits/browse page. Default is 'Date Added'."); ?>
        </p>
        <?php echo $view->formSelect('exhibit_builder_sort_browse', get_option('exhibit_builder_sort_browse'), ['aria-describedby' => 'exhibit_builder_sort_browse-explanation'], ['added' => __('Date Added'), 'alpha' => __('Alphabetical'), 'recent' => __('Recent')]); ?>
    </div>
</div>
<div class="field">
    <div class="two columns alpha">
        <?php echo $view->formLabel('exhibit_builder_researcher_permissions', __('Contributor/Researcher Permissions')); ?>
    </div>
    <div class="inputs five columns omega">
        <p class="explanation" id="exhibit_builder_researcher_permissions-explanation">
            <?php echo __('Allow Contributor and Researcher users to view unpublished exhibits.'); ?>
        </p>
        <?php echo get_view()->formCheckbox('exhibit_builder_researcher_permissions', get_option('exhibit_builder_researcher_permissions'), ['aria-describedby' => 'exhibit_builder_researcher_permissions-explanation'], array('checked' => 1)); ?> 
    </div>
</div>
