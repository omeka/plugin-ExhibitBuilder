var Omeka = Omeka || {};
Omeka.ExhibitBuilder = {};

(function ($) {
    Omeka.ExhibitBuilder.deleteElement = function (actionButton, element, inputs) {
        var container = $(actionButton).parents(element).first();
        var inputsContainer = container.find(inputs).first();
        if (inputsContainer.hasClass('deleted')) {
            container.find('input, select, textarea').attr('disabled', 'disabled');
        } else {
            container.find('input, select, textarea').removeAttr('disabled');
        }
    }

    Omeka.ExhibitBuilder.setSearchVisibility = function(show) {
        var searchForm = $('#page-search-form');

        if (typeof show === 'undefined') {
            show = !searchForm.is(':visible');
        }

        $('.search-toggle.active').removeClass('active');

        if (show) {
            searchForm.show();
            $('.hide-form').addClass('active');
        } else {
            searchForm.hide();
            $('.show-form').addClass('active');
        }
    }

    Omeka.ExhibitBuilder.loadItemOptionsForm = function(data, itemOptionsUrl, panel, options) {
        $(panel).addClass('loading');
        $.ajax({
            url: itemOptionsUrl,
            method: 'POST',
            dataType: 'html',
            data: data,
            success: function (response) {
                if (typeof data.caption !== 'undefined') {
                    if (!data.caption) {
                        data.caption = '';
                    }
                    tinymce.get('attachment-caption').setContent(data.caption);
                }
                $(options).html(response);
            },
            complete: function() {
                $(panel).removeClass('loading');
            }
        });
    };

    Omeka.ExhibitBuilder.setUpBlocks = function(blockFormUrl) {
        function sortAttachments(ancestor) {
            $(ancestor).find('.selected-item-list').sortable({
                items: '> .attachment',
                revert: 200,
                placeholder: 'ui-sortable-highlight',
                tolerance: 'pointer',
                stop: function () {
                    $(this).find('.attachment-order').each(function (index) {
                        $(this).val(index + 1);
                    });
                }
            });
        }

        var expandCollapseSrAlerts = $('#expand-collapse-sr-alerts');
        var expandCollapseSrAlertsRepeat = $('#expand-collapse-sr-alerts-repeat');
        $('#block-container').on('click', '.expand-collapse button', function() {
            var expandCollapseButton = $(this);
            var expandCollapseSuccessMessage = expandCollapseButton.data('success-message');
            if (expandCollapseButton.hasClass('expand')) {
                $('.sortable-item.block-header > .drawer-toggle[aria-expanded=false').click();
            } else {
                $('.sortable-item.block-header > .drawer-toggle[aria-expanded=true').click();
            }
            if (expandCollapseSrAlerts.text() == '') {
                expandCollapseSrAlerts.text(expandCollapseSuccessMessage);
                expandCollapseSrAlertsRepeat.text('');
            } else {
                expandCollapseSrAlertsRepeat.text(expandCollapseSuccessMessage);
                expandCollapseSrAlerts.text('');
            }
        });

        $('#block-container').sortable({
            items: '> .block-form',
            handle: '> .sortable-item',
            revert: 200,
            placeholder: 'ui-sortable-highlight',
            tolerance: 'pointer',
            forcePlaceholderSize: true,
            forceHelperSize: false,
            helper: 'clone',
            start: function (event, ui) {
                ui.item.find('textarea').each(function () {
                    tinyMCE.EditorManager.execCommand('mceRemoveEditor', false, this.id);
                });
                ui.helper.find('.block-body').hide();
                var height = ui.helper.find('.block-header').outerHeight();
                ui.helper.height(height);
                ui.placeholder.height(height);
            },
            stop: function (event, ui) {
                $(this).find('.block-order').each(function (index) {
                    $(this).val(index + 1);
                });
                ui.item.find('textarea').each(function () {
                    tinyMCE.EditorManager.execCommand('mceAddEditor', false, this.id);
                });
            }
        });

        var blockIndex = $('.block-form').length;

        $('.add-link').click(function (event) {
            var newLayout = $('input[name=new-block-layout]:checked').val();
            var newLayoutSuccessMessage = $('.layout.selected').data('success-message');
            if (!newLayout) return;

            $.post(
                blockFormUrl,
                {
                    layout: newLayout,
                    order: ++blockIndex
                },
                function (data) {
                    $(data)
                        .insertBefore('.add-block')
                        .trigger('exhibit-builder-refresh-wysiwyg')
                        .trigger('exhibit-builder-add-block');
                    var layoutSrAlert = $('#layout-sr-alert');
                    var layoutSrAlertRepeat = $('#layout-sr-alert-repeat');
                    if (layoutSrAlert.text() !== newLayoutSuccessMessage) {
                        layoutSrAlert.text(newLayoutSuccessMessage);
                        layoutSrAlertRepeat.text('');
                    } else {
                        layoutSrAlertRepeat.text(newLayoutSuccessMessage);
                        layoutSrAlert.text('');
                    }
                },
                'html'
            );
        });

        $('.layout').click(function (event) {
            var layout_id = $(this).attr('id');
            var layoutSrAlert = $('#layout-sr-alert');
            if (layoutSrAlert.text() !== '') {
                layoutSrAlert.text('');
            }
            $(this).find('input[type="radio"]').prop('checked', true);
            $('.selected').removeClass('selected');
            $(this).addClass('selected');
            $('.'+layout_id + '.layout-description').addClass('selected');
            $('.add-link').removeAttr('disabled');
        });

        $('#block-container').on('omeka:delete-drawer omeka:undo-drawer-delete', '.delete-drawer, .undo-delete', function (e) {
            Omeka.ExhibitBuilder.deleteElement(this, '.block-form', '.drawer-contents');
        });

        $('#block-container').on('click', '.delete-element, .undo-delete', function (e) {
            var deleteButton = $(this);
            var attachment = deleteButton.parents('.attachment');
            attachment.find('.attachment-header, .attachment-body').toggleClass('deleted');
            Omeka.ExhibitBuilder.deleteElement(this, '.attachment', '.attachment-body');
            if (attachment.find('.deleted').length > 0) {
                attachment.find('.edit-attachment').attr('disabled', 'disabled');
                attachment.find('.undo-delete').focus();
            } else {
                attachment.find('.edit-attachment').removeAttr('disabled');
                attachment.find('.delete-element').focus();
            }
        });

        $('#block-container').on('exhibit-builder-add-block', '.block-form', function () {
            sortAttachments(this);
        });

        sortAttachments('#block-container');
    };

    Omeka.ExhibitBuilder.themeConfig = function() {
        if ($('#theme').val() === '') {
            $('.configure-button').hide();
        }

        $('#theme').change(function() {
            if ($(this).val() === '') {
                $('.configure-button').hide();
            } else {
                $('.configure-button').show();
            }
        });
    };

    Omeka.ExhibitBuilder.setUpItemsSelect = function (itemOptionsUrl) {
        /*
         * Use AJAX to retrieve the list of items that can be attached.
         */
        function getItems(uri, parameters) {
            $('#attachment-panel').addClass('loading');
            $.ajax({
                url: uri,
                data: parameters,
                method: 'GET',
                success: function(data) {
                    $('#item-select').html(data);
                    $(document).trigger("omeka:loaditems");
                },
                error: function(xhr, textStatus, errorThrown) {
                    alert('Error getting items: ' . textStatus);
                },
                complete: function() {
                    $('#attachment-panel').removeClass('loading');
                }
            });
        }

        // Initially load the paginated items
        getItems($('#search').attr('action'));

        // Make search and pagination use AJAX to respond.
        $('#search').submit(function(event) {
            event.preventDefault();
            getItems(this.action, $(this).serialize());
            Omeka.ExhibitBuilder.setSearchVisibility(false);
        });
        $('#item-form').on('click', '.pagination a, #view-all-items', function (event) {
            event.preventDefault();
            getItems(this.href);
            Omeka.ExhibitBuilder.setSearchVisibility(false);
        });
        $('#item-select').on('submit', '.pagination form', function (event) {
            event.preventDefault();
            getItems(this.action + '?' + $(this).serialize());
            Omeka.ExhibitBuilder.setSearchVisibility(false);
        });

        Omeka.ExhibitBuilder.setSearchVisibility(false);
        $('.search-toggle').click(function (event) {
            event.preventDefault();
            Omeka.ExhibitBuilder.setSearchVisibility();
        });

        // Hook select buttons to item options form
        $('#item-select').on('click', '.select-item', function (event) {
            event.preventDefault();
            var data = {item_id: $(this).parent().data('itemId')};
            Omeka.ExhibitBuilder.loadItemOptionsForm(data, itemOptionsUrl, '#attachment-panel', '#attachment-item-options');
            $('#attachment-panel')
                .addClass('editing-attachment')
                .removeClass('editing-selection');
            $(document).trigger('exhibit-builder-select-item');
        });

        $('#change-selected-item').on('click', function (event) {
            event.preventDefault();
            $('#attachment-panel')
                .removeClass('editing-attachment')
                .addClass('editing-selection');
        });

        $('#revert-selected-item').on('click', function (event) {
            event.preventDefault();
            $('#attachment-panel')
                .addClass('editing-attachment')
                .removeClass('editing-selection');
        });
    };

    Omeka.ExhibitBuilder.setUpAttachments = function (attachmentUrl, itemOptionsUrl) {
        function applyAttachment() {
            var options = $('#attachment-options');
            var data = getAttachmentData(options, false);

            var targetedItem = $('.item-targeted').removeClass('item-targeted');
            var targetedBlock = targetedItem.parents('.block-form');
            data.block_index = targetedBlock.data('blockIndex');

            if (targetedItem.is('.attachment')) {
                data.index = targetedItem.data('attachment-index');
            } else {
                data.index = targetedBlock.find('.attachment').length;
            }

            $.ajax({
                url: attachmentUrl,
                method: 'POST',
                dataType: 'html',
                data: data,
                success: function (response) {
                    if (targetedItem.is('.attachment')) {
                        targetedItem.replaceWith(response);
                    } else {
                        targetedBlock.find('.add-item').before(response);
                    }
                }
            });
        }

        function getAttachmentData(container, hidden) {
            var item_id, file_id, caption;

            if (hidden) {
                item_id = container.find('input[name*="[item_id]"]').val();
                file_id = container.find('input[name*="[file_id]"]').val();
                caption = container.find('input[name*="[caption]"]').val();
            } else {
                item_id = container.find('input[name="item_id"]').val();
                file_id = container.find('input[name="file_id"]:checked').val();
                caption = tinymce.get(container.find('textarea[name="caption"]').attr('id')).getContent();
            }

            return {
                'item_id': item_id,
                'file_id': file_id,
                'caption': caption,
            };
        }

        function targetAttachment(attachment) {
            $('.item-targeted').removeClass('item-targeted');
            $(attachment).addClass('item-targeted');
        }

        var attachmentPanel = $('#attachment-panel');
        Omeka.ExhibitBuilder.createDialog(attachmentPanel);

        $('#attachment-item-options').on('click','.file-select .item-file', function(event) {
            $(this).find('input[type="radio"]').prop('checked', true);
            $('.selected').removeClass('selected');
            $(this).addClass('selected');
        });

        $('#apply-attachment').on('click', function (event) {
            event.preventDefault();
            applyAttachment();
            attachmentPanel.dialog('close');
        });

        $('#block-container').on('click', '.add-item', function (event) {
            event.preventDefault();
            targetAttachment(this);

            tinymce.get('attachment-caption').setContent('');
            attachmentPanel
                .removeClass('editing-attachment')
                .removeClass('editing-selection')
                .dialog('open');
        });

        $('#block-container').on('click', '.edit-attachment', function (event) {
            var attachment;
            event.preventDefault();

            attachment = $(this).parent();
            targetAttachment(attachment);
            Omeka.ExhibitBuilder.loadItemOptionsForm(getAttachmentData(attachment, true), itemOptionsUrl, '#attachment-panel', '#attachment-item-options');
            $(document).trigger('exhibit-builder-select-item');
            attachmentPanel.addClass('editing-attachment').dialog('open');
        });
    };

    /**
     * Enable drag and drop sorting for elements.
     */
    Omeka.ExhibitBuilder.enableSorting = function () {
        $('.sortable').nestedSortable({
            listType: 'ul',
            items: 'li.page',
            handle: '.sortable-item',
            revert: 200,
            forcePlaceholderSize: true,
            forceHelperSize: true,
            toleranceElement: '> div',
            placeholder: 'ui-sortable-highlight',
            containment: 'document',
            maxLevels: 3
        });
    };

    Omeka.ExhibitBuilder.setUpFormSubmission = function () {
        $('#exhibit-metadata-form').submit(function (event) {
            // add ids to li elements so that we can pull out the parent/child relationships
            var listData = $('#page-list').nestedSortable('serialize');
            var deletedIds = [];
            $('#page-list .deleted').each(function () {
                deletedIds.push($(this).parent().attr('id').match(/_(.*)/)[1]);
            });

            $('#pages-hidden').val(listData);
            $('#pages-delete-hidden').val(deletedIds.join(','));
        });
    };

    Omeka.ExhibitBuilder.setUpPageValidate = function (validateUrl) {
        $('#exhibit-page-form').submit(function (event) {
            $('.page-validate-message').remove();
            $.ajax({
                url: validateUrl,
                method: 'POST',
                dataType: 'json',
                data: $('#title, #slug, #layout_data-template, #layout_data-class').serialize(),
                async: false,
                success: function (response) {
                    if (!response.success) {
                        event.preventDefault();
                        $(document).scrollTop(0);
                        $.each(response.messages, function (key, value) {
                            var invalidInput = jQuery('#' + key);
                            invalidInput.attr('aria-describedby', key + '-error');
                            var message = '<span class="error page-validate-message" id="' + key + '-error">' + value + '</span>';
                            invalidInput.after(message)
                                .parent().effect('shake', {distance: 10});
                            invalidInput.focus();
                        });
                    }
                }
            });
        });
        // Ensure that invalid form elements are focusable before the browser
        // displays error messages.
        $('#exhibit-page-form :input').on('invalid', function(e) {
            const invalidElement = $(e.target);
            if (invalidElement.is(':visible')) {
                return;
            }
            invalidElement.closest('.layout-options').find('.drawer-toggle').click();
        });
    };

    Omeka.ExhibitBuilder.setUpCoverImageChooser = function (coverImageChooserUrl, itemOptionsUrl) {
        var coverImagePanel = $('#cover-image-panel');
        var selected_cover_image_id = $('#cover_image_file_id').val();

        Omeka.ExhibitBuilder.createDialog(coverImagePanel);

        function getCoverImageData(container) {
            var item_id, file_id;

            item_id = container.find('input[name="cover_image_item_id"]').val();
            file_id = container.find('input[name="cover_image_file_id"]').val();

            return {
                'item_id': item_id,
                'file_id': file_id,
            };
        }

        // Hook select buttons to item options form
        $('#item-select').on('click', '.select-item', function (event) {
            event.preventDefault();
            var data = {item_id: $(this).parent().data('itemId')};
            Omeka.ExhibitBuilder.loadItemOptionsForm(data, itemOptionsUrl, '#cover-image-panel', '#cover-image-item-options');
            $('#cover-image-panel')
                .addClass('editing-cover-image')
                .removeClass('editing-selection');
            $(document).trigger('exhibit-builder-select-item');
        });

        function chooseCoverImage(fileId){
            $.ajax({
                url: coverImageChooserUrl ,
                method: 'GET',
                dataType: 'html',
                data: {"id": fileId},
                success: function (response) {
                    $('.cover-image-form-elements').replaceWith(response);
                    $('.cover-image-form-elements').addClass('attached');
                },
                error: function(xhr, textStatus, errorThrown) {
                    alert('Error getting items: ' . textStatus);
                }
            });
        }

        $('#cover-image-container').on('click', '.edit-cover-image', function (event) {
            var coverImage;
            event.preventDefault();

            if($(this).hasClass('first-time-cover-image')) {
                coverImagePanel
                    .removeClass('editing-cover-image')
                    .removeClass('editing-selection')
                    .dialog('open');
            } else {
                coverImage = $(this).parent();
                Omeka.ExhibitBuilder.loadItemOptionsForm(getCoverImageData(coverImage), itemOptionsUrl, '#cover-image-panel', '#cover-image-item-options');
                coverImagePanel.addClass('editing-cover-image').dialog('open');
            }
        });

        $('#choose-cover-image').on('click', function (event) {
            file_id = $('input[name="file_id"]:checked').val();
            event.preventDefault();
            chooseCoverImage(file_id);
            coverImagePanel.dialog('close');
        });

        $('#cover-image-item-options').on('click','.file-select .item-file', function(event) {
            $(this).find('input[type="radio"]').prop('checked', true);
            $('.selected').removeClass('selected');
            $(this).addClass('selected');
        });

        $('#change-selected-item').on('click', function (event) {
            event.preventDefault();
            $('#cover-image-panel')
                .removeClass('editing-cover-image')
                .addClass('editing-selection');
        });

        $('#revert-selected-item').on('click', function (event) {
            event.preventDefault();
            $('#cover-image-panel')
                .removeClass('editing-selection')
                .addClass('editing-cover-image');
        });
    }

    Omeka.ExhibitBuilder.setUpCoverImageSelect = function(browseUri) {
        /*
         * Use AJAX to retrieve the list of items that can be attached.
         */
        function getItems(uri, parameters) {
            if(typeof parameters == "undefined")
                parameters = "search=";
            $('#cover-image-panel').addClass('loading');
            parameters+= "&hasImage=1";
            $.ajax({
                url: uri,
                data: parameters,
                dataType: 'html',
                method: 'GET',
                success: function(data) {
                    $('#item-select').html(data);
                },
                error: function(xhr, textStatus, errorThrown) {
                    alert('Error getting items: ' . textStatus);
                },
                complete: function() {
                    $('#cover-image-panel').removeClass('loading');
                }
            });
        }

        getItems(browseUri);

        // Make search and pagination use AJAX to respond.
        $('#search').submit(function(event) {
            event.preventDefault();
            getItems(this.action, $(this).serialize());
            Omeka.ExhibitBuilder.setSearchVisibility(false);
        });

        Omeka.ExhibitBuilder.setSearchVisibility(false);
        $('.search-toggle').click(function (event) {
            event.preventDefault();
            Omeka.ExhibitBuilder.setSearchVisibility();
        });

        $('#item-form').on('click', '.pagination a, #view-all-items', function (event) {
            event.preventDefault();
            getItems(this.href);
            Omeka.ExhibitBuilder.setSearchVisibility(false);
        });

        $('#cover-image-container').on('click', '.delete-element, .undo-delete', function () {
            $('#cover-image-container').find('.attachment-header, .attachment-body').toggleClass('deleted');
            Omeka.ExhibitBuilder.deleteElement(this, '.cover-image-form-elements', '.attachment-body');
            if ($('#cover-image-container .attachment-header').hasClass('deleted')) {
                $('#cover-image-container .undo-delete').focus();
                $('.edit-cover-image.button').attr('disabled', 'disabled');
                $('#cover-image-container .attachment-body').attr('aria-hidden', 'true');
            } else {
                $('#cover-image-container .delete-element').focus();
                $('.edit-cover-image.button').removeAttr('disabled');
                $('#cover-image-container .attachment-body').removeAttr('aria-hidden');
            }
        });
    }

    Omeka.ExhibitBuilder.createDialog = function (panel) {
        panel.dialog({
            autoOpen: false,
            modal: true,
            resizable: false,
            create: function () {
                $(this).dialog('widget').draggable('option', {
                    containment: 'window',
                    scroll: false
                });
            },
            open: function () {
                function refreshDialog() {
                    panel.dialog('option', {
                        width: Math.min($(window).width() - 100, 600),
                        height: Math.min($(window).height() - 100, 500),
                        position: {my: 'center', at: 'center center+22', of: window}
                    });
                }

                refreshDialog();
                $('body').css('overflow', 'hidden');
                $(window).on('resize.ExhibitBuilder', function () {
                    refreshDialog();
                });
            },
            beforeClose: function () {
                $('body').css('overflow', 'inherit');
                $(window).off('resize.ExhibitBuilder');
                $('#attachment-item-options').empty();
            },
            dialogClass: 'item-dialog'
        });
    }

    $.widget('ui.dialog', $.ui.dialog, {
        _allowInteraction: function (event) {
            if (this._super(event)) {
                return true;
            }

            if ($(event.target).closest('.tox-tinymce-aux').length) {
                return true;
            }
        }
    });
})(jQuery);
